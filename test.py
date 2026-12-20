from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path('ReelFlow').resolve()
with sync_playwright() as pw:
    c=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True).new_context()
    page=c.new_page()
    c.add_init_script("""window.config={}; window.chrome=window.chrome||{};
    chrome.storage={local:{get:(d,f)=>f({...d,...config}),set:v=>Object.assign(config,v)},onChanged:{addListener:f=>window.change=f}};
    chrome.tabs={query:(q,f)=>f([])}; chrome.runtime={onMessage:{addListener:()=>{}}};""")
    popup=c.new_page()
    popup.route('https://example.org/*',lambda r:r.fulfill(path=root/r.request.url.split('/')[-1]))
    popup.goto('https://example.org/popup.html')
    popup.wait_for_timeout(300)
    popup.check('#enabled')
    popup.locator('#delay').press('Home')
    popup.wait_for_timeout(200)
    popup.locator('body').screenshot(path='Preview.png')
    page.bring_to_front()
    for host,path,label in [('instagram','reels/','Next reel'),('facebook','reel/123','Next reel'),('youtube','shorts/123','Next video'),('tiktok','','Go to next video')]:
        url='https://www.'+host+'.com/'+path
        page.route(url,lambda route:route.fulfill(content_type='text/html',body=f'''<video width="350" height="550"></video><div id="navigation-button-down"><button aria-label="{label}" onclick="window.count++">Next</button></div>
        <div role="region" aria-label="Comments">Hello</div>
        <script>window.count=0;window.t=9.9;window.paused=true;
        Object.defineProperties(document.querySelector('video'),{{duration:{{value:10}},currentTime:{{get:()=>t}},paused:{{get:()=>window.paused}}}})</script>'''))
        page.goto(url)
        page.evaluate('(v)=>Object.assign(config,v)',popup.evaluate('config'))
        page.add_script_tag(path=str(root/'settings.js'))
        page.add_script_tag(path=str(root/'feed.js'))
        page.wait_for_timeout(400)
        page.evaluate('window.paused=false')
        page.wait_for_timeout(350)
        page.evaluate('t=0')
        page.wait_for_timeout(350)
        assert page.evaluate('window.count')==0
        page.evaluate("document.querySelector('[role=region]').remove();t=9.9")
        page.wait_for_timeout(400)
        page.evaluate('t=0')
        page.wait_for_function('window.count===1',timeout=2500)
        print(host,'passed')
    popup.bring_to_front()
    popup.select_option('#mode','timer')
    popup.fill('#seconds','1')
    popup.locator('#seconds').press('Tab')
    popup.wait_for_timeout(300)
    page.bring_to_front()
    page.evaluate("(p)=>change(Object.fromEntries(Object.entries(p).map(([k,v])=>[k,{newValue:v}])),'local')",popup.evaluate('config'))
    page.evaluate('setInterval(()=>{t+=.1},100)')
    page.wait_for_function('window.count===2',timeout=3500)
    print('timer passed')
    c.close()
