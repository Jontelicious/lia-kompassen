"""Run from the repo root with Python and Playwright Chromium installed."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
import threading
import unittest

from playwright.sync_api import sync_playwright


sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from start import TemplateHandler


class QuietHandler(TemplateHandler):
    def log_message(self, *args):
        pass


class Suggestions(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(
            QuietHandler, directory=Path(__file__).resolve().parents[1]))
        cls.addClassCleanup(server.server_close)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        cls.addClassCleanup(server.shutdown)
        cls.url = f'http://127.0.0.1:{server.server_port}/'
        runner = sync_playwright().start()
        cls.addClassCleanup(runner.stop)
        cls.browser = runner.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        context = self.browser.new_context(viewport={'width': 1300, 'height': 940})
        self.addCleanup(context.close)
        self.p = context.new_page()
        self.p.set_default_timeout(5000)
        self.errors = []
        self.p.on('pageerror', lambda e: self.errors.append(str(e)))
        self.p.goto(self.url)
        self.nav('Kom igång & AI-stöd')
        prompt = Path('forslag-ai.txt').read_text(encoding='utf-8')
        self.sample, _ = json.JSONDecoder().raw_decode(prompt[prompt.index('{'):])

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def ready(self):
        self.p.wait_for_function("document.body.dataset.ready==='true'")

    def nav(self, name):
        self.ready()
        if self.p.locator('#menu').is_visible():
            self.p.locator('#menu').click()
        self.p.get_by_role('button', name=name, exact=True).click()

    def preview(self, content):
        self.p.locator('#open-suggestions').click()
        self.p.locator('[name=suggestions]').fill(
            content if isinstance(content, str) else json.dumps(content))
        self.p.locator('#review-suggestions').click()

    def snapshot(self):
        self.ready()
        return self.p.evaluate('() => JSON.stringify({db,profile})')

    def test_prompt_and_readme(self):
        self.p.context.grant_permissions(['clipboard-read', 'clipboard-write'])
        for path in ['', 'demo/']:
            self.p.goto(self.url + path)
            self.nav('Kom igång & AI-stöd')
            self.p.click('#copy-suggestions')
            self.p.get_by_text('Prompten kopierades.', exact=False).wait_for()
            copied = self.p.evaluate('navigator.clipboard.readText()')
            self.assertEqual(copied, Path('forslag-ai.txt').read_text(encoding='utf-8'))
            for link in self.p.locator('.guide-section a').all():
                href = link.get_attribute('href')
                if not href.startswith(('https:', '#')):
                    self.assertTrue(self.p.request.get(link.evaluate('a => a.href')).ok)
        example = Path('README.md').read_text(encoding='utf-8').split('```json')[1].split('```')[0]
        self.assertEqual(self.sample, json.loads(example))
        self.preview(example)
        self.assertIn('av 3', self.p.inner_text('#suggestion-count'))

    def test_existing_workspace(self):
        self.p.goto(self.url+'demo/')
        self.nav('Kom igång & AI-stöd')
        before = json.loads(self.snapshot())
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        saved = json.loads(self.snapshot())
        addition = saved['db']['orgs'].pop()
        self.assertEqual(addition['title'], 'Exempelbolaget')
        self.assertEqual(before, saved)

    def test_select_and_repeat(self):
        before = self.snapshot()
        self.preview(self.sample)
        self.assertEqual(self.snapshot(), before)
        self.p.click('#cancel')
        self.assertEqual(self.snapshot(), before)
        self.preview(self.sample)
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('#suggestion-error', state='visible')
        self.assertIn('Markera', self.p.inner_text('#suggestion-error'))
        self.p.check('[name=pick0]')
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        saved = json.loads(self.snapshot())
        self.assertEqual(saved['profile'], self.sample['profile'])
        self.assertFalse(saved['db']['facts'])
        self.assertEqual(saved['db']['orgs'][0]['stage'], 'Ej kontaktad')
        self.nav('Kom igång & AI-stöd')
        self.sample['profile']['Ort och pendling'] = 'Skriv inte över'
        self.sample['items'].append(self.sample['items'][0])
        self.preview(self.sample)
        self.assertEqual(self.p.inner_text('#suggestion-count'), 'Nya förslag · 1 av 4')
        self.p.check('[name=pick1]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.assertEqual(json.loads(self.snapshot())['profile'], saved['profile'])
        self.assertEqual(json.loads(self.snapshot())['db']['orgs'], saved['db']['orgs'])

    def test_file_and_views(self):
        for kind in ['practice', 'phrases', 'materials', 'watches']:
            item = dict(type=kind, title='Test', detail='<img src=x onerror=alert(1)>')
            if kind == 'watches':
                item.update(source='https://example.org/', employer='Exempel', deadline='2030-01-02')
            self.sample['items'].append(item)
        self.p.click('#open-suggestions')
        self.p.set_input_files('#suggestion-file', dict(name='test.json',
            mimeType='application/json', buffer=json.dumps(self.sample).encode()))
        self.p.wait_for_function("document.querySelector('[name=suggestions]').value.length > 0")
        self.p.click('#review-suggestions')
        self.assertEqual(self.p.locator('#fields img').count(), 0)
        for choice in self.p.locator('#fields input').all():
            choice.check()
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        db = json.loads(self.snapshot())['db']
        self.assertEqual(db['watches'][0]['status'], 'För granskning')
        self.assertEqual(db['phrases'][0]['status'], 'Utkast')
        self.assertFalse(db['applications'])
        for name in ['Fakta & projekt','CV & profil','Arbetsgivare','Formuleringar',
                     'Intervjuträning','Bevakade LIA-platser','Kalender','Kanban']:
            self.nav(name)
            self.assertEqual(self.p.locator('#view img').count(), 0)
        self.assertTrue(self.p.evaluate('() => !!parseStudentBackup(JSON.stringify({schema:1,profile,data:db}))'))

    def test_reject_invalid(self):
        before = self.snapshot()
        invalid = [dict(status='Verifierat'), dict(type='applications'),
                   dict(source='javascript:alert(1)'), dict(source='https://user@example.org/'),
                   dict(type='watches', employer='x', source='https://example.org', deadline='2030-02-31'),
                   dict(type='watches', employer='x'), dict(detail=123), dict(title=' ')]
        cases = ['{', dict(schema=1, data={}), dict(self.sample, profile={'__proto__':'x'}),
                 dict(self.sample, items=self.sample['items']*16)]
        cases += [dict(self.sample, items=[dict(self.sample['items'][0], **extra)]) for extra in invalid]
        for case in cases:
            self.preview(case)
            self.assertTrue(self.p.inner_text('#suggestion-error'))
            self.p.click('#cancel')
            self.assertEqual(self.snapshot(), before)

    def test_prevent_stale_write(self):
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        other = self.p.context.new_page()
        other.goto(self.url)
        other.wait_for_function("document.body.dataset.ready==='true'")
        other.evaluate("""() => localStorage.setItem(storageKey('profile'),
                           JSON.stringify({'Namn eller alias':'Andra fliken'}))""")
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('#suggestion-error', state='visible')
        self.assertIn('andra flikar', self.p.inner_text('#suggestion-error'))
        self.p.reload()
        self.assertIn('Andra fliken', self.snapshot())
        self.assertFalse(json.loads(self.snapshot())['db']['orgs'])

    def test_old_editor_after_import(self):
        older = self.p.context.new_page()
        older.goto(self.url)
        older.click('nav [data-tab="3"]')
        older.click('[data-add=orgs]')
        older.fill('[name=title]', 'Behåll mitt utkast')
        older.fill('[name=detail]', 'Anteckning')
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        older.click('button[type=submit]')
        older.wait_for_function("!document.querySelector('dialog').open || document.querySelector('#write-error')")
        self.p.reload()
        titles = [r['title'] for r in json.loads(self.snapshot())['db']['orgs']]
        self.assertEqual(titles, ['Exempelbolaget'])
        self.assertTrue(older.locator('dialog').is_visible())
        self.assertEqual(older.input_value('[name=title]'), 'Behåll mitt utkast')
        self.assertIn('andra flikar', older.inner_text('dialog'))

    def test_no_torn_import_without_rollback(self):
        self.preview(self.sample)
        self.p.check('[name=pick0]')
        self.p.check('[name=pick2]')
        self.p.evaluate("""() => {
            const write=IDBObjectStore.prototype.put;
            window.writes=0;
            IDBObjectStore.prototype.put=function(...args){
              if(++window.writes>1)throw Error('interrupted');
              return write.apply(this,args);
            };
            Storage.prototype.setItem=()=>{throw Error('legacy write blocked')};
            Storage.prototype.removeItem=()=>{throw Error('rollback blocked')};
        }""")
        self.p.click('button[type=submit]')
        self.p.wait_for_function("!document.querySelector('dialog').open || document.querySelector('#suggestion-error').textContent")
        writes = self.p.evaluate('window.writes')
        self.p.reload()
        saved = json.loads(self.snapshot())
        self.assertEqual(len(saved['db']['orgs']), 1)
        self.assertEqual(saved['profile'], self.sample['profile'])
        self.assertEqual(writes, 1)

    def test_choose_second_alternative(self):
        first = self.sample['items'][0]
        second = dict(first, title='  KURSPROJEKT  ', detail='Behåll denna')
        self.preview(dict(self.sample, profile={}, items=[first, second]))
        self.assertEqual(self.p.locator('#fields input').count(), 2)
        self.p.check('[name=pick0]')
        self.p.check('[name=pick1]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('#suggestion-error', state='visible')
        self.assertIn('en variant', self.p.inner_text('#suggestion-error'))
        self.assertFalse(json.loads(self.snapshot())['db']['facts'])
        self.p.uncheck('[name=pick0]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        facts = json.loads(self.snapshot())['db']['facts']
        self.assertEqual([item['detail'] for item in facts], ['Behåll denna'])

    def test_ad_identity_and_links(self):
        ad = dict(type='watches', employer='Test', title='LIA', detail='En annons',
                  source='https://example.org/job?id=1&lang=sv')
        tracked = dict(ad, source='https://example.org/job?lang=sv&UTM_Source=mail&id=1&gclid=abc#top')
        different = dict(ad, source='https://example.org/job?id=2&lang=sv')
        self.preview(dict(self.sample, profile={}, items=[ad,tracked,different]))
        self.assertIn('2 av 3', self.p.inner_text('#suggestion-count'))
        link = self.p.locator('#fields a').nth(1)
        self.assertEqual(link.get_attribute('href'), tracked['source'])
        self.assertEqual(link.get_attribute('target'), '_blank')
        self.assertEqual(set(link.get_attribute('rel').split()), {'noopener','noreferrer'})
        self.p.check('[name=pick1]')
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        rows = json.loads(self.snapshot())['db']['watches']
        self.assertEqual([r['source'] for r in rows], [tracked['source'],different['source']])
        self.nav('Kom igång & AI-stöd')
        self.preview(dict(self.sample, profile={}, items=[ad]))
        self.assertEqual(self.p.locator('#fields input').count(), 0)

    def test_legacy_migration_and_backup(self):
        old = json.loads(self.snapshot())['db']
        old.pop('watches')
        old['orgs'].append(dict(title='Före', status='Prioriterad', detail='Redan här', custom='Spara'))
        profile = {'Namn eller alias': 'Granskare'}
        self.p.evaluate("""([data,p]) => {
            localStorage.setItem(storageKey('v1'),JSON.stringify(data));
            localStorage.setItem(storageKey('profile'),JSON.stringify(p));
        }""", [old,profile])
        self.p.reload()
        self.assertIn('Granskare', self.snapshot())
        self.nav('Kom igång & AI-stöd')
        self.preview(self.sample)
        self.p.check('[name=pick0]')
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        migrated = json.loads(self.snapshot())
        self.assertEqual(migrated['profile'], {**profile, **self.sample['profile']})
        self.assertEqual(migrated['db']['orgs'][0], old['orgs'][0])
        self.assertEqual(len(migrated['db']['orgs']), 2)
        self.assertEqual(migrated['db']['watches'], [])
        with self.p.expect_download() as download:
            self.p.click('#export')
        exported = json.loads(download.value.path().read_text(encoding='utf-8'))
        self.assertEqual(exported, dict(schema=1, data=migrated['db'], profile=migrated['profile']))
        for backup in [dict(schema=1, data=old, profile=profile), exported]:
            self.p.once('dialog', lambda d: d.accept())
            self.p.set_input_files('#import', dict(name='test.json',
                mimeType='application/json', buffer=json.dumps(backup).encode()))
            self.p.wait_for_function("document.querySelector('#notice').textContent.includes('importerats')")
            self.p.reload()
            expected = dict(db={'watches': [], **backup['data']}, profile=backup['profile'])
            self.assertEqual(json.loads(self.snapshot()), expected)

    def test_stale_profile_and_kanban(self):
        self.p.goto(self.url+'demo/')
        self.nav('Min profil')
        self.p.fill('[data-profile="Namn eller alias"]', 'Sparad')
        self.p.click('#save-profile')
        self.p.wait_for_function("document.querySelector('#profile-notice').textContent.includes('sparad')")
        other = self.p.context.new_page()
        other.goto(self.url+'demo/')
        other.click('nav [data-tab="7"]')
        other.fill('[data-profile="Namn eller alias"]', 'Utkast')
        self.nav('Kom igång & AI-stöd')
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        expected = json.loads(self.snapshot())
        other.click('#save-profile')
        other.wait_for_function("document.querySelector('#profile-notice').textContent.includes('andra flikar')")
        self.assertEqual(other.input_value('[data-profile="Namn eller alias"]'), 'Utkast')
        other.click('nav [data-tab="10"]')
        other.locator('[data-move]').first.select_option(index=1)
        other.wait_for_function("document.querySelector('#move-result').textContent.includes('andra flikar')")
        self.p.reload()
        self.assertEqual(json.loads(self.snapshot()), expected)

    def test_queued_writes(self):
        # Release two waiting tabs together. Only one may commit the initial state.
        other = self.p.context.new_page()
        other.goto(self.url)
        other.wait_for_function("document.body.dataset.ready==='true'")
        for tab, value in [(self.p,'A'), (other,'B')]:
            tab.click('nav [data-tab="7"]')
            tab.fill('[data-profile="Namn eller alias"]', value)
        self.p.evaluate("""() => new Promise(ready => {
            navigator.locks.request(workspaceKey, () => new Promise(done => {
                window.releaseLock=done;
                ready();
            }));
        })""")
        try:
            self.p.click('#save-profile')
            other.click('#save-profile')
            self.p.wait_for_function("async () => (await navigator.locks.query()).pending.filter(l=>l.name===workspaceKey).length===2")
        finally:
            self.p.evaluate('window.releaseLock()')
        self.p.wait_for_function("document.querySelector('#profile-notice').textContent.includes('sparad')")
        other.wait_for_function("document.querySelector('#profile-notice').textContent.includes('andra flikar')")
        self.p.reload()
        self.assertEqual(json.loads(self.snapshot())['profile']['Namn eller alias'], 'A')

    def test_preview_source_and_privacy(self):
        prompt = Path('README.md').read_text(encoding='utf-8').split('```text')[1].split('```')[0]
        for word in ['säkerhetskopia', 'privata kontakter', 'lösenord', 'konfidentiellt']:
            self.assertIn(word, prompt)
        self.p.set_viewport_size({'width':320, 'height':780})
        source = 'https://example.org/' + 'a'*200 + '?tag=1&x=2'
        self.sample['items'][0]['source'] = source
        self.preview(self.sample)
        self.assertTrue(self.p.evaluate("document.querySelector('#fields').scrollWidth <= document.querySelector('#fields').clientWidth"))
        link = self.p.locator('#fields a')
        self.assertEqual(link.get_attribute('href'), source)
        self.p.keyboard.press('Tab')
        self.p.keyboard.press('Tab')
        self.assertTrue(link.evaluate('a=>document.activeElement===a'))

    def test_storage_failure(self):
        before = self.snapshot()
        self.preview(self.sample)
        self.p.check('[name=pick0]')
        self.p.check('[name=pick2]')
        self.p.evaluate("""() => {
            const put=IDBObjectStore.prototype.put;
            IDBObjectStore.prototype.put=function(...args){
              const req=put.apply(this,args);
              req.onsuccess=()=>this.transaction.abort();
              return req;
            };
        }""")
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('#suggestion-error', state='visible')
        self.assertIn('Kunde inte spara', self.p.inner_text('#suggestion-error'))
        self.assertEqual(self.snapshot(), before)
        self.p.reload()
        self.assertEqual(self.snapshot(), before)

    def test_failed_migration_retains_legacy_and_form(self):
        self.p.evaluate("""() => {
            localStorage.setItem(storageKey('profile'), JSON.stringify({'Namn eller alias':'Före'}));
            localStorage.setItem(storageKey('v1'), JSON.stringify(emptyStudentData()));
        }""")
        self.p.reload()
        before = self.snapshot()
        self.nav('Kom igång & AI-stöd')
        self.preview(self.sample)
        self.p.check('[name=pick0]')
        self.p.check('[name=pick2]')
        self.p.evaluate("""() => {
            IDBObjectStore.prototype.put=()=>{throw new DOMException('quota','QuotaExceededError')};
            Storage.prototype.setItem=()=>{throw Error('quota')};
            Storage.prototype.removeItem=()=>{throw Error('blocked')};
        }""")
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('#suggestion-error', state='visible')
        self.assertTrue(self.p.is_checked('[name=pick2]'))
        self.assertIsNone(self.p.evaluate('localStorage.getItem(workspaceKey)'))
        self.p.reload()
        self.assertEqual(self.snapshot(), before)

    def test_no_web_locks_and_stale_restore(self):
        self.p.evaluate("Object.defineProperty(navigator,'locks',{value:undefined})")
        other = self.p.context.new_page()
        other.goto(self.url)
        other.wait_for_function("document.body.dataset.ready==='true'")
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        expected = self.snapshot()
        other.once('dialog', lambda d: d.accept())
        backup = dict(schema=1, data=other.evaluate('emptyStudentData()'), profile={})
        other.set_input_files('#import', dict(name='test.json',
            mimeType='application/json', buffer=json.dumps(backup).encode()))
        other.wait_for_function("document.querySelector('#state').textContent.includes('andra flikar')")
        self.p.reload()
        self.assertEqual(self.snapshot(), expected)

    def test_mobile_demo_and_contacts(self):
        self.p.set_viewport_size({'width': 360, 'height': 800})
        self.p.goto(self.url+'demo/')
        self.nav('Kom igång & AI-stöd')
        self.assertTrue(self.p.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        self.preview(self.sample)
        self.assertTrue(self.p.evaluate("document.querySelector('#fields').scrollWidth <= document.querySelector('#fields').clientWidth"))
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.nav('Arbetsgivare')
        self.p.get_by_role('button', name='Exempelbolaget', exact=True).click()
        self.p.click('[data-contact-import]')
        data = dict(schema='lia-contacts-v1', employer='Exempelbolaget', contacts=[])
        self.p.fill('#contact-import-json', json.dumps(data))
        self.p.click('[data-contact-import-preview]')
        self.assertIn('Inga kontaktförslag', self.p.inner_text('#contact-import-error'))
        data['contacts'].append(dict(name='Test', source='https://example.org/'))
        self.p.fill('#contact-import-json', json.dumps(data))
        self.p.click('[data-contact-import-preview]')
        self.p.check('[name=contactImportPick0]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        self.assertIn('Exempelbolaget', self.snapshot())
        self.p.goto(self.url)
        self.assertFalse(json.loads(self.snapshot())['db']['orgs'])


    def test_legacy_write_after_migration(self):
        old = self.p.context.new_page()
        old.goto(self.url)
        old.wait_for_function("document.body.dataset.ready==='true'")
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        # An already open baseline tab knows only the original profile key.
        old.evaluate("""localStorage.setItem(storageKey('profile'),
                     JSON.stringify({'Namn eller alias':'Sent tillägg'}))""")
        self.p.wait_for_selector('#recovery')
        self.nav('Min profil')
        self.p.click('#save-profile')
        self.assertIn('andra flikar', self.p.inner_text('#profile-notice'))
        self.p.reload()
        self.ready()
        self.assertIn('olika versioner', self.p.inner_text('#recovery'))
        with self.p.expect_download() as download:
            self.p.get_by_text('Exportera äldre profil', exact=True).click()
        candidate = json.loads(download.value.path().read_text(encoding='utf-8'))
        self.assertEqual(candidate['profile']['Namn eller alias'], 'Sent tillägg')
        self.assertEqual(candidate['data']['orgs'][0]['title'], 'Exempelbolaget')
        self.p.once('dialog', lambda d: d.accept())
        with self.p.expect_navigation():
            self.p.get_by_text('Använd äldre profil', exact=True).click()
        self.assertEqual(json.loads(self.snapshot()), dict(db=candidate['data'], profile=candidate['profile']))
        self.assertEqual(self.p.locator('#recovery').count(), 0)

    def test_changed_intermediate_workspace_on_reopen(self):
        self.p.evaluate("""localStorage.setItem(workspaceKey,JSON.stringify({
            schema:1,data:db,profile:{'Namn eller alias':'Tidigare'}}))""")
        self.p.reload()
        self.assertIn('Tidigare', self.snapshot())
        self.nav('Min profil')
        self.p.fill('[data-profile="Namn eller alias"]', 'Aktuell')
        self.p.click('#save-profile')
        self.p.wait_for_function("document.querySelector('#profile-notice').textContent.includes('sparad')")
        self.p.evaluate("""localStorage.setItem(workspaceKey,JSON.stringify({
            schema:1,data:db,profile:{'Namn eller alias':'Parallell'}}))""")
        self.p.reload()
        self.assertIn('Aktuell', self.snapshot())
        with self.p.expect_download() as download:
            self.p.get_by_text('Exportera äldre arbetsyta', exact=True).click()
        self.assertIn('Parallell', download.value.path().read_text(encoding='utf-8'))
        self.p.once('dialog', lambda d: d.accept())
        with self.p.expect_navigation():
            self.p.get_by_text('Behåll visade uppgifter', exact=True).click()
        self.assertIn('Aktuell', self.snapshot())
        self.assertEqual(self.p.locator('#recovery').count(), 0)

    def test_simultaneous_without_locks(self):
        other = self.p.context.new_page()
        other.goto(self.url)
        for tab, value in [(self.p,'A'), (other,'B')]:
            tab.wait_for_function("document.body.dataset.ready==='true'")
            tab.evaluate("Object.defineProperty(navigator,'locks',{value:undefined})")
            tab.click('nav [data-tab="7"]')
            tab.fill('[data-profile="Namn eller alias"]', value)
        # Keep a readwrite transaction open so both clicks queue before either commits.
        self.p.evaluate("""() => {
            window.hold=true;
            const store=workspaceStore.transaction('workspaces','readwrite').objectStore('workspaces');
            const wait=()=>{if(window.hold)store.get('barrier').onsuccess=wait};
            wait();
        }""")
        try:
            for tab in [self.p,other]:
                tab.evaluate("document.querySelector('#save-profile').click()")
                self.assertTrue(tab.evaluate('writePending'))
        finally:
            self.p.evaluate('window.hold=false')
        for tab in [self.p,other]:
            tab.wait_for_function("!writePending")
        messages = [tab.inner_text('#profile-notice') for tab in [self.p, other]]
        self.assertEqual(sum('sparad' in s for s in messages), 1)
        self.assertEqual(sum('andra flikar' in s for s in messages), 1)
        self.p.reload()
        expected = 'A' if 'sparad' in messages[0] else 'B'
        self.assertEqual(json.loads(self.snapshot())['profile']['Namn eller alias'], expected)

    def test_large_legacy_records(self):
        self.p.evaluate("""() => {
            const data=emptyStudentData();
            data.facts.push({title:'Stor',status:'Pågående',detail:'x'.repeat(3020000)});
            localStorage.setItem(storageKey('v1'),JSON.stringify(data));
        }""")
        self.p.reload()
        self.nav('Min profil')
        self.p.fill('[data-profile="Namn eller alias"]', 'Efter')
        self.p.click('#save-profile')
        self.p.wait_for_function("document.querySelector('#profile-notice').textContent.includes('sparad')")
        self.p.reload()
        self.ready()
        self.assertEqual(self.p.evaluate("profile['Namn eller alias']"), 'Efter')
        self.assertEqual(self.p.evaluate("db.facts[0].detail.length"), 3020000)
        self.assertIsNone(self.p.evaluate('localStorage.getItem(workspaceKey)'))
        self.assertTrue(self.p.evaluate("localStorage.getItem(storageKey('v1'))===JSON.stringify(db)"))

    def test_corrupt_profile_can_export_and_recover(self):
        self.p.evaluate("""() => {
            const data=emptyStudentData();
            data.orgs.push({title:'Bevarad',status:'Prioriterad',detail:'Anteckning'});
            localStorage.setItem(storageKey('v1'),JSON.stringify(data));
            localStorage.setItem(storageKey('profile'),'{');
        }""")
        self.p.reload()
        self.ready()
        self.assertIn('profil', self.p.inner_text('#recovery'))
        with self.p.expect_download() as download:
            self.p.click('#export')
        saved = json.loads(download.value.path().read_text(encoding='utf-8'))
        self.assertEqual(saved['data']['orgs'][0]['title'], 'Bevarad')
        self.assertEqual(saved['profile'], {})
        self.p.once('dialog', lambda d: d.accept())
        with self.p.expect_navigation():
            self.p.get_by_text('Fortsätt med läsbara uppgifter', exact=True).click()
        self.assertEqual(json.loads(self.snapshot())['db'], saved['data'])
        self.assertFalse(self.p.evaluate('storageBlocked'))
        self.assertEqual(self.p.evaluate("localStorage.getItem(storageKey('profile'))"), '{')

    def test_section_anchors(self):
        ads = [dict(type='watches', employer='Test', title='LIA', detail='En annons',
                    source='https://example.org/jobb#lia-'+key) for key in ['it','ekonomi']]
        self.preview(dict(self.sample, profile={}, items=ads))
        self.p.check('[name=pick0]')
        self.p.check('[name=pick1]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        rows = json.loads(self.snapshot())['db']['watches']
        self.assertEqual([r['source'] for r in rows], [r['source'] for r in ads])

    def test_unavailable_store(self):
        self.p.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined})")
        self.p.reload()
        self.ready()
        self.assertTrue(self.p.is_disabled('#export'))
        self.assertIn('Kunde inte läsa', self.p.inner_text('#recovery'))
        self.nav('Min profil')
        self.p.click('#save-profile')
        self.assertIn('Kunde inte läsa', self.p.inner_text('#profile-notice'))

        self.p.goto(self.url+'demo/')
        self.ready()
        self.assertIn('fiktiva exempel', self.p.inner_text('#recovery'))
        self.assertTrue(self.p.is_disabled('#reset-demo'))
        self.assertTrue(json.loads(self.snapshot())['db']['orgs'])
        self.assertTrue(self.p.is_enabled('#export'))

    def test_aborted_ordinary_edit_can_retry(self):
        self.nav('Arbetsgivare')
        self.p.click('[data-add=orgs]')
        self.p.fill('[name=title]', 'Försök igen')
        self.p.fill('[name=detail]', 'Anteckning')
        self.p.evaluate("""() => {
            const put=IDBObjectStore.prototype.put;
            IDBObjectStore.prototype.put=function(...args){
                IDBObjectStore.prototype.put=put;
                const req=put.apply(this,args);
                req.onsuccess=()=>this.transaction.abort();
                return req;
            };
        }""")
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('#write-error')
        self.assertEqual(self.p.input_value('[name=title]'), 'Försök igen')
        self.assertEqual(json.loads(self.snapshot())['db']['orgs'], [])
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.p.reload()
        self.assertEqual([r['title'] for r in json.loads(self.snapshot())['db']['orgs']], ['Försök igen'])

    def test_both_legacy_formats_on_first_open(self):
        self.p.evaluate("""() => {
            const data=emptyStudentData();
            data.orgs.push({title:'Tidigare',status:'Prioriterad',detail:'Äldre'});
            localStorage.setItem(storageKey('v1'),JSON.stringify(data));
            localStorage.setItem(storageKey('profile'),JSON.stringify({'Namn eller alias':'Tidigare'}));
            localStorage.setItem(workspaceKey,JSON.stringify({schema:1,data:db,profile:{'Namn eller alias':'Senare'}}));
        }""")
        self.p.reload()
        self.assertIn('Senare', self.snapshot())
        self.assertTrue(self.p.evaluate('storageBlocked'))
        self.p.set_viewport_size(dict(width=320, height=660))
        self.assertTrue(self.p.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        self.p.once('dialog', lambda d: d.accept())
        with self.p.expect_navigation():
            self.p.get_by_text('Använd äldre profil och poster', exact=True).click()
        saved = json.loads(self.snapshot())
        self.assertEqual(saved['profile']['Namn eller alias'], 'Tidigare')
        self.assertEqual(saved['db']['orgs'][0]['title'], 'Tidigare')
        self.assertFalse(self.p.evaluate('storageBlocked'))

    def export_json(self, selector='#export'):
        with self.p.expect_download() as download:
            self.p.click(selector)
        return json.loads(download.value.path().read_text(encoding='utf-8'))

    def hold_next_write(self):
        # Keep the transaction alive after put succeeds but before commit.
        self.p.evaluate("""() => {
            const put=IDBObjectStore.prototype.put;
            IDBObjectStore.prototype.put=function(...args){
                IDBObjectStore.prototype.put=put;
                const request=put.apply(this,args);
                request.onsuccess=()=>{
                    window.pendingPut=true;
                    const wait=()=>{
                        if(window.finishPut==='abort')this.transaction.abort();
                        else if(!window.finishPut)this.get('barrier').onsuccess=wait;
                    };
                    wait();
                };
                return request;
            };
        }""")

    def release_write(self, outcome):
        self.p.evaluate("value=>{window.finishPut=value}", outcome)
        self.p.wait_for_function('!writePending')

    def test_partial_combined_workspace(self):
        original = self.p.evaluate("""() => {
            const data=emptyStudentData();
            data.orgs.push({title:'Kvar',status:'Prioriterad',detail:'Test'});
            const raw=JSON.stringify({schema:1,data,profile:{'Namn eller alias':'Testare','Ort och pendling':42}});
            localStorage.setItem(workspaceKey,raw);
            return raw;
        }""")
        self.p.reload()
        saved = json.loads(self.snapshot())
        self.assertEqual([o['title'] for o in saved['db']['orgs']], ['Kvar'])
        self.assertIn('profil', self.p.inner_text('#recovery'))
        self.assertTrue(self.p.evaluate('storageBlocked'))
        exported = self.export_json()
        self.assertEqual(exported['data'], json.loads(original)['data'])
        self.assertEqual(exported['profile'], {'Namn eller alias':'Testare'})
        self.assertTrue(self.p.evaluate("raw=>!!parseStudentBackup(raw)", json.dumps(exported)))
        self.assertTrue(self.p.evaluate("""raw=>{try{parseStudentBackup(raw);return false}catch{return true}}""",original))
        self.p.once('dialog', lambda d: d.accept())
        with self.p.expect_navigation():
            self.p.get_by_text('Fortsätt med läsbara uppgifter', exact=True).click()
        self.assertEqual(json.loads(self.snapshot()), saved)
        self.assertFalse(self.p.evaluate('storageBlocked'))
        self.assertEqual(self.p.evaluate('localStorage.getItem(workspaceKey)'), original)

    def test_readonly_export_without_indexeddb(self):
        self.p.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined})")
        for combined in (False, True):
            raw = self.p.evaluate("""combined=>{
                const data=emptyStudentData(),p={'Namn eller alias':'Före'};
                data.orgs.push({title:combined?'Samlad':'Delad',status:'Prioriterad',detail:'Test'});
                if(combined)localStorage.setItem(workspaceKey,JSON.stringify({schema:1,data,profile:p}));
                else{
                    localStorage.setItem(storageKey('v1'),JSON.stringify(data));
                    localStorage.setItem(storageKey('profile'),JSON.stringify(p));
                }
                return JSON.stringify(localStorage);
            }""",combined)
            self.p.reload()
            self.ready()
            self.assertTrue(self.p.is_enabled('#export'))
            self.assertIn('skrivskydd',self.p.inner_text('#recovery').lower())
            self.assertTrue(self.p.is_disabled('#import-button'))
            self.assertTrue(self.p.evaluate('storageBlocked'))
            exported=self.export_json()
            self.assertEqual(exported['data']['orgs'][0]['title'], 'Samlad' if combined else 'Delad')
            self.assertEqual(exported['profile']['Namn eller alias'],'Före')
            self.nav('Min profil')
            self.p.fill('[data-profile="Namn eller alias"]', 'Ej sparad')
            self.p.click('#save-profile')
            self.assertNotIn('är sparad',self.p.inner_text('#profile-notice'))
            self.assertEqual(self.p.evaluate('JSON.stringify(localStorage)'),raw)
            self.assertEqual(self.export_json(),exported)

    def test_backup_during_aborted_move(self):
        self.p.goto(self.url+'demo/')
        self.nav('Kanban')
        before=self.export_json()
        self.hold_next_write()
        self.p.locator('[data-move]').first.select_option(index=1)
        self.p.wait_for_function('window.pendingPut')
        try:
            during=self.export_json()
        finally:
            self.release_write('abort')
        self.assertEqual(during['data']['orgs'],before['data']['orgs'])
        self.assertEqual(self.export_json(),before)
        self.p.reload()
        self.ready()
        self.assertEqual(self.export_json(),before)

    def test_late_commit_preserves_new_editor(self):
        self.nav('Arbetsgivare')
        self.hold_next_write()
        self.p.click('[data-add=orgs]')
        self.p.fill('[name=title]','Första')
        self.p.fill('[name=detail]','Första anteckningen')
        self.p.click('button[type=submit]')
        self.p.wait_for_function('window.pendingPut')
        try:
            self.p.click('#cancel')
            self.p.click('[data-add=orgs]')
            self.p.fill('[name=title]','Andra')
            self.p.fill('[name=detail]','Mitt utkast')
        finally:
            self.release_write('commit')
        self.assertTrue(self.p.is_visible('dialog'))
        self.assertEqual(self.p.input_value('[name=title]'),'Andra')
        self.assertEqual(self.p.input_value('[name=detail]'),'Mitt utkast')
        self.assertEqual([o['title'] for o in json.loads(self.snapshot())['db']['orgs']],['Första'])
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog',state='hidden')
        self.p.reload()
        self.assertEqual([o['title'] for o in json.loads(self.snapshot())['db']['orgs']],['Första','Andra'])


    def test_company_edits_and_contact_actions(self):
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.nav('Arbetsgivare')
        self.p.get_by_role('button', name='Exempelbolaget', exact=True).click()
        for selector,field,value in [
            ('[data-log]', 'note', 'Första samtalet'),
            ('[data-follow-up]', 'next', 'Boka möte'),
            ('[data-contact="0:-1"]', 'name', 'Testperson'),
            ('[data-edit="orgs:0"]', 'title', 'Uppdaterat namn')
        ]:
            self.p.click(selector)
            self.p.fill('[name='+field+']',value)
            self.p.click('button[type=submit]')
            self.p.wait_for_selector('dialog',state='hidden')
            self.assertIn(value,self.p.inner_text('#view'))
        self.p.click('[data-primary]')
        self.p.wait_for_selector('[data-primary][aria-pressed=true]')
        before=self.export_json()
        self.hold_next_write()
        self.p.click('[data-archive]')
        self.p.wait_for_function('window.pendingPut')
        try:
            self.assertEqual(self.export_json(),before)
        finally:
            self.release_write('commit')
        self.p.reload()
        self.ready()
        row=self.export_json()['data']['orgs'][0]
        self.assertEqual(row['title'],'Uppdaterat namn')
        self.assertEqual(row['next'],'Boka möte')
        self.assertEqual(json.loads(row['journal'])[0]['note'],'Första samtalet')
        self.assertTrue(json.loads(row['contacts'])[0]['archived'])
        self.assertNotIn('primaryContact',row)

    def test_late_suggestion_commit_preserves_new_paste(self):
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.hold_next_write()
        self.p.click('button[type=submit]')
        self.p.wait_for_function('window.pendingPut')
        try:
            self.p.click('#cancel')
            self.p.click('#open-suggestions')
            self.p.fill('[name=suggestions]','Nästa utkast')
        finally:
            self.release_write('commit')
        self.assertTrue(self.p.is_visible('dialog'))
        self.assertEqual(self.p.input_value('[name=suggestions]'),'Nästa utkast')
        self.assertEqual(len(json.loads(self.snapshot())['db']['orgs']),1)

    def test_readonly_partial_legacy_after_recent_save(self):
        self.p.evaluate("""() => {
            const data=emptyStudentData();
            data.orgs.push({title:'Tidigare',status:'Prioriterad',detail:'Test'});
            localStorage.setItem(workspaceKey,JSON.stringify({schema:1,data,profile:{}}));
        }""")
        self.p.reload()
        self.nav('Min profil')
        self.p.fill('[data-profile="Namn eller alias"]', 'Senaste')
        self.p.click('#save-profile')
        self.p.wait_for_function("document.querySelector('#profile-notice').textContent.includes('sparad')")
        self.p.evaluate("""() => {
            const old=JSON.parse(localStorage.getItem(workspaceKey));
            old.profile={'Ort och pendling':false};
            localStorage.setItem(workspaceKey,JSON.stringify(old));
        }""")
        self.p.add_init_script("""if(sessionStorage.getItem('offline')){
            Object.defineProperty(window,'indexedDB',{value:undefined});
        }""")
        self.p.evaluate("sessionStorage.setItem('offline','yes')")
        self.p.reload()
        self.ready()
        self.assertIn('äldre kopia',self.p.inner_text('#recovery'))
        exported=self.export_json()
        self.assertEqual(exported['data']['orgs'][0]['title'],'Tidigare')
        self.assertEqual(exported['profile'],{})
        self.p.evaluate("sessionStorage.removeItem('offline')")
        self.p.reload()
        self.assertIn('Senaste',self.snapshot())
        self.assertTrue(self.p.evaluate('storageBlocked'))


    def test_newer_profile_draft_after_delayed_save(self):
        self.nav('Min profil')
        field = '[data-profile="Namn eller alias"]'
        self.p.fill(field, 'Första')
        self.hold_next_write()
        self.p.click('#save-profile')
        self.p.wait_for_function('window.pendingPut')
        try:
            self.p.fill(field, 'Andra')
            self.p.click('#save-profile')
        finally:
            self.release_write('commit')
        self.assertEqual(self.p.input_value(field), 'Andra')
        self.assertEqual(self.export_json()['profile']['Namn eller alias'], 'Första')
        self.assertNotIn('Profilen är sparad', self.p.inner_text('#profile-notice'))
        self.assertNotIn('Sparat i', self.p.inner_text('#state'))
        self.assertIn('Spara profil', self.p.inner_text('#profile-notice'))
        self.p.click('#save-profile')
        self.p.wait_for_function("document.querySelector('#profile-notice').textContent.includes('är sparad')")
        self.p.fill(field, 'Tredje')
        self.assertNotIn('är sparad', self.p.inner_text('#profile-notice'))
        self.p.reload()
        self.assertEqual(json.loads(self.snapshot())['profile']['Namn eller alias'], 'Andra')

    def test_legacy_recovery_salvages_valid_rows(self):
        raw = self.p.evaluate("""() => {
            const data=emptyStudentData();
            data.facts.push({title:'Första',status:'Utkast',custom:'Kvar'},
                            {title:'Trasig',status:42},
                            {title:'Sista',status:'Utkast'});
            data.orgs.push({title:'Bevarad',status:'Prioriterad',detail:'Test'});
            localStorage.setItem(storageKey('v1'),JSON.stringify(data));
            return JSON.stringify(data);
        }""")
        self.p.reload()
        shown = json.loads(self.snapshot())['db']
        self.assertEqual([o['title'] for o in shown['orgs']], ['Bevarad'])
        self.assertEqual([o['title'] for o in shown['facts']], ['Första','Sista'])
        self.assertEqual(shown['facts'][0]['custom'], 'Kvar')
        self.assertTrue(self.p.evaluate('storageBlocked'))
        self.assertIn('Fakta och projekt',self.p.inner_text('#recovery'))
        exported = self.export_json()
        self.assertEqual(exported['data'],shown)
        self.assertTrue(self.p.evaluate('raw=>!!parseStudentBackup(raw)',json.dumps(exported)))
        self.assertTrue(self.p.evaluate("""raw=>{
            try{parseStudentBackup(JSON.stringify({schema:1,data:JSON.parse(raw)}));return false}
            catch{return true}
        }""",raw))
        self.p.once('dialog',lambda d:d.accept())
        with self.p.expect_navigation():
            self.p.get_by_text('Fortsätt med läsbara uppgifter',exact=True).click()
        self.assertEqual(json.loads(self.snapshot())['db'],shown)
        self.assertFalse(self.p.evaluate('storageBlocked'))
        self.assertEqual(self.p.evaluate("localStorage.getItem(storageKey('v1'))"),raw)

    def test_retry_same_kanban_destination(self):
        self.p.goto(self.url+'demo/')
        self.nav('Kanban')
        menu = self.p.locator('[data-move]').first
        index = int(menu.get_attribute('data-move'))
        target = menu.evaluate("m=>stagesFor(boardArea)[Number(m.options[1].value)][0]")
        self.hold_next_write()
        menu.select_option(index=1)
        self.p.wait_for_function('window.pendingPut')
        self.release_write('abort')
        self.assertIn('Kunde inte spara',self.p.inner_text('#move-result'))
        self.assertEqual(menu.input_value(), '')
        menu.select_option(index=1)
        self.p.wait_for_function("document.querySelector('#move-result').textContent.includes('→')")
        self.p.reload()
        actual=json.loads(self.snapshot())['db']['orgs'][index]
        self.assertEqual(actual['stage'],target)


    def test_partial_lists_in_readonly_combined_workspace(self):
        self.p.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined})")
        original = self.p.evaluate("""()=>{
            const data=emptyStudentData();
            data.facts=null;
            data.orgs=[null, {title:'Behåll',status:'Prioriterad'}, {title:'Fel',status:[]}, 3];
            delete data.watches;
            const raw=JSON.stringify({schema:1,data,profile:{'Namn eller alias':'Testare'}});
            localStorage.setItem(workspaceKey,raw);
            return raw;
        }""")
        self.p.reload()
        self.ready()
        warning=self.p.inner_text('#recovery')
        self.assertIn('Arbetsgivare (3 oläsbara poster)',warning)
        self.assertIn('Fakta och projekt',warning)
        self.assertNotIn('Bevakade LIA-platser',warning)
        exported=self.export_json()
        self.assertEqual(exported['data']['orgs'],[dict(title='Behåll',status='Prioriterad')])
        self.assertEqual(exported['profile']['Namn eller alias'],'Testare')
        self.assertEqual(self.p.evaluate('localStorage.getItem(workspaceKey)'),original)
        self.assertTrue(self.p.is_disabled('#import-button'))

    def test_late_partial_legacy_records_export_only(self):
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog',state='hidden')
        current=self.export_json()
        self.p.evaluate("""()=>{
            const data=emptyStudentData();
            data.facts.push({title:'Fel',status:7});
            data.orgs.push({title:'Äldre',status:'Prioriterad'});
            localStorage.setItem(storageKey('v1'),JSON.stringify(data));
        }""")
        self.p.reload()
        self.ready()
        self.assertEqual(self.export_json(),current)
        self.assertEqual(self.p.get_by_text('Använd äldre poster',exact=True).count(),0)
        with self.p.expect_download() as download:
            self.p.get_by_text('Exportera läsbara äldre poster',exact=True).click()
        older=json.loads(download.value.path().read_text(encoding='utf-8'))
        self.assertEqual(older['data']['orgs'][0]['title'],'Äldre')
        self.assertEqual(older['data']['facts'],[])
        self.assertEqual(self.export_json(),current)

    def test_profile_click_before_web_lock(self):
        self.nav('Min profil')
        field='[data-profile="Namn eller alias"]'
        self.p.fill(field,'Vid klick')
        self.p.evaluate("""() => new Promise(ready => {
            navigator.locks.request(workspaceKey, () => new Promise(done => {
                window.releaseLock=done;
                ready();
            }));
        })""")
        try:
            self.p.click('#save-profile')
            self.p.fill(field,'Efter klick')
        finally:
            self.p.evaluate('window.releaseLock()')
        self.p.wait_for_function('!writePending')
        self.assertEqual(self.export_json()['profile']['Namn eller alias'],'Vid klick')
        self.assertEqual(self.p.input_value(field),'Efter klick')
        self.assertIn('Spara profil',self.p.inner_text('#profile-notice'))


    def start_profile_write_and_return(self):
        self.nav('Min profil')
        alias = '[data-profile="Namn eller alias"]'
        city = '[data-profile="Ort och pendling"]'
        self.p.fill(alias, 'Tidigare')
        self.p.click('#save-profile')
        self.p.wait_for_function("document.querySelector('#profile-notice').textContent.includes('är sparad')")
        self.hold_next_write()
        self.p.fill(alias, 'Uppdaterad')
        self.p.fill(city, 'Exempelstad')
        self.p.click('#save-profile')
        self.p.wait_for_function('window.pendingPut')
        self.nav('Översikt')
        self.nav('Min profil')
        return alias, city

    def test_return_to_profile_during_save(self):
        alias, city = self.start_profile_write_and_return()
        try:
            self.assertEqual(self.export_json()['profile']['Namn eller alias'], 'Tidigare')
        finally:
            self.release_write('commit')
        # Even another explicit save must never revert the completed update.
        notice = self.p.inner_text('#profile-notice')
        shown = self.p.input_value(alias), self.p.input_value(city)
        self.p.click('#save-profile')
        self.p.wait_for_function('!writePending')
        self.p.reload()
        saved = json.loads(self.snapshot())['profile']
        self.assertEqual(saved['Namn eller alias'], 'Uppdaterad')
        self.assertEqual(saved['Ort och pendling'], 'Exempelstad')
        self.assertEqual(shown, ('Uppdaterad', 'Exempelstad'))
        self.assertIn('Profilen är sparad', notice)

    def test_edit_returned_profile_during_save(self):
        alias, city = self.start_profile_write_and_return()
        try:
            self.p.fill(city, 'Ny ort')
        finally:
            self.release_write('commit')
        self.assertEqual(self.p.input_value(alias), 'Uppdaterad')
        self.assertEqual(self.p.input_value(city), 'Ny ort')
        self.assertIn('Spara profil', self.p.inner_text('#profile-notice'))
        self.assertEqual(self.export_json()['profile']['Ort och pendling'], 'Exempelstad')
        self.p.click('#save-profile')
        self.p.wait_for_function('!writePending')
        self.p.reload()
        profile = json.loads(self.snapshot())['profile']
        self.assertEqual(profile['Namn eller alias'], 'Uppdaterad')
        self.assertEqual(profile['Ort och pendling'], 'Ny ort')

    def test_aborted_profile_after_navigation(self):
        alias, city = self.start_profile_write_and_return()
        self.release_write('abort')
        self.assertIn('Kunde inte spara', self.p.inner_text('#profile-notice'))
        self.assertEqual(self.export_json()['profile']['Namn eller alias'], 'Tidigare')
        self.assertEqual(self.p.input_value(alias), 'Uppdaterad')
        self.assertEqual(self.p.input_value(city), 'Exempelstad')
        self.p.click('#save-profile')
        self.p.wait_for_function('!writePending')
        self.p.reload()
        self.assertEqual(json.loads(self.snapshot())['profile']['Namn eller alias'], 'Uppdaterad')


    def test_returned_profile_intentional_revert_is_a_draft(self):
        alias, city = self.start_profile_write_and_return()
        try:
            self.p.fill(alias, 'Tidigare')
            self.p.fill(city, '')
            self.nav('Översikt')
        finally:
            self.release_write('commit')
        self.nav('Min profil')
        self.assertIn('Spara profil', self.p.inner_text('#profile-notice'))
        self.assertEqual(self.p.input_value(alias), 'Tidigare')
        self.assertEqual(self.p.input_value(city), '')
        saved = self.export_json()['profile']
        self.assertEqual(saved['Namn eller alias'], 'Uppdaterad')
        self.assertEqual(saved['Ort och pendling'], 'Exempelstad')
        self.p.reload()
        self.nav('Min profil')
        self.assertEqual(self.p.input_value(alias), 'Uppdaterad')
        self.assertEqual(self.p.input_value(city), 'Exempelstad')

    def test_profile_draft_and_suggestion_commit(self):
        self.nav('Min profil')
        alias = '[data-profile="Namn eller alias"]'
        city = '[data-profile="Ort och pendling"]'
        self.p.fill(alias, 'Mitt utkast')
        self.nav('Kom igång & AI-stöd')
        self.preview(dict(self.sample, profile={'Namn eller alias':'Förslag','Ort och pendling':'Exempelstad'}))
        self.assertEqual(self.p.locator('[name=pick0]').count(), 0)
        self.p.check('[name=pick1]')
        self.hold_next_write()
        self.p.click('button[type=submit]')
        self.p.wait_for_function('window.pendingPut')
        try:
            self.p.click('#cancel')
            self.nav('Min profil')
            self.p.fill(alias, 'Senare utkast')
        finally:
            self.release_write('commit')
        self.assertEqual(self.p.input_value(alias), 'Senare utkast')
        self.assertEqual(self.p.input_value(city), 'Exempelstad')
        self.assertIn('Spara profil', self.p.inner_text('#profile-notice'))
        self.assertEqual(self.export_json()['profile'], {'Ort och pendling':'Exempelstad'})

    def test_confirmed_restore_replaces_profile_draft(self):
        self.nav('Min profil')
        alias = '[data-profile="Namn eller alias"]'
        self.p.fill(alias, 'Mitt utkast')
        backup = self.export_json()
        self.assertEqual(backup['profile'], {})
        backup['profile'] = {'Namn eller alias':'Återställd'}
        self.p.once('dialog', lambda d: d.accept())
        self.p.set_input_files('#import',dict(name='test.json',mimeType='application/json',
                                              buffer=json.dumps(backup).encode()))
        self.p.wait_for_function("document.querySelector('#notice').textContent.includes('importerats')")
        self.assertEqual(self.p.input_value(alias),'Återställd')
        self.assertEqual(self.export_json(),backup)


    def test_profile_changes_after_restore_confirmation(self):
        self.nav('Min profil')
        alias = '[data-profile="Namn eller alias"]'
        city = '[data-profile="Ort och pendling"]'
        self.p.fill(alias, 'Ersätt detta')
        backup = self.export_json()
        backup['profile'] = {'Namn eller alias':'Återställd', 'Ort och pendling':'Exempelstad'}
        self.hold_next_write()
        self.p.once('dialog', lambda d: d.accept())
        self.p.set_input_files('#import',dict(name='test.json',mimeType='application/json',
                                              buffer=json.dumps(backup).encode()))
        self.p.wait_for_function('window.pendingPut')
        try:
            self.p.fill(city, 'Skrevs efter bekräftelsen')
        finally:
            self.release_write('commit')
        self.assertEqual(self.p.input_value(alias), 'Återställd')
        self.assertEqual(self.p.input_value(city), 'Skrevs efter bekräftelsen')
        self.assertIn('Spara profil', self.p.inner_text('#profile-notice'))
        self.assertEqual(self.export_json(), backup)

    def test_local_guides_keep_swedish_characters(self):
        for path in sorted(Path('.').glob('*.txt')):
            self.p.goto(self.url + path.name)
            self.assertEqual(self.p.evaluate('document.characterSet'), 'UTF-8', path.name)
            self.assertEqual(self.p.text_content('pre').strip(), path.read_text(encoding='utf-8').strip())

    def test_suggestion_preserves_global_draft_reminder(self):
        self.nav('Min profil')
        alias = '[data-profile="Namn eller alias"]'
        self.p.fill(alias, 'Utkast')
        self.nav('Kom igång & AI-stöd')
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.p.click('button[type=submit]')
        self.p.wait_for_selector('dialog', state='hidden')
        self.assertIn('Spara profil', self.p.inner_text('#state'))
        saved = self.export_json()
        self.assertEqual(saved['profile'], {})
        self.assertEqual(len(saved['data']['orgs']), 1)
        self.nav('Min profil')
        self.assertEqual(self.p.input_value(alias), 'Utkast')

    def test_late_import_updates_active_register(self):
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.hold_next_write()
        self.p.click('button[type=submit]')
        self.p.wait_for_function('window.pendingPut')
        try:
            self.p.click('#cancel')
            self.nav('Arbetsgivare')
            self.p.fill('#search', 'Exempel')
            self.p.evaluate("document.querySelector('#search').setSelectionRange(2, 4)")
            self.assertNotIn('Exempelbolaget', self.p.inner_text('#register-results'))
        finally:
            self.release_write('commit')
        self.assertIn('Exempelbolaget', self.p.inner_text('#register-results'))
        self.assertEqual(self.p.input_value('#search'), 'Exempel')
        self.assertEqual(self.p.evaluate('document.activeElement.id'), 'search')
        self.assertEqual(self.p.eval_on_selector('#search', 'e => [e.selectionStart, e.selectionEnd]'), [2, 4])

    def check_register_focus_after_import(self, tabs, selector):
        self.preview(self.sample)
        self.p.check('[name=pick2]')
        self.hold_next_write()
        self.p.click('button[type=submit]')
        self.p.wait_for_function('window.pendingPut')
        try:
            self.p.click('#cancel')
            self.nav('Arbetsgivare')
            self.p.fill('#search', 'Exempel')
            for _ in range(tabs):
                self.p.keyboard.press('Tab')
            self.assertTrue(self.p.locator(selector + ':focus').count())
        finally:
            self.release_write('commit')
        self.assertIn('Exempelbolaget', self.p.inner_text('#register-results'))
        self.assertEqual(self.p.input_value('#search'), 'Exempel')
        self.assertTrue(self.p.locator(selector + ':focus').count())
        self.assertIn('Ort: Exempelstad', self.p.inner_text('#filter'))

    def test_import_keeps_city_filter_focus(self):
        self.check_register_focus_after_import(1, '#filter')
        self.p.keyboard.press('Tab')
        self.assertEqual(self.p.evaluate('document.activeElement.id'), 'priority')

    def test_import_keeps_priority_filter_focus(self):
        self.check_register_focus_after_import(2, '#priority')

    def test_import_keeps_add_button_focus(self):
        self.check_register_focus_after_import(3, '[data-add="orgs"]')
        self.p.keyboard.press('Enter')
        self.assertTrue(self.p.is_visible('dialog [name=title]'))


if __name__ == '__main__':
    unittest.main()
