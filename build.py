import json,zipfile
from pathlib import Path
root=Path('ReelFlow')
icons={}
for size in [16,32,48,128]:
    icons[str(size)]=f'{size}.png'
matches=['https://'+prefix+site+'.com/*' for site in ['instagram','facebook','youtube','tiktok'] for prefix in ['','www.']]
manifest=dict(manifest_version=3,name='ReelFlow',version='1.0.1',description='Automatically advance Instagram and Facebook Reels, YouTube Shorts and TikTok videos at the end or on a timer.',permissions=['storage'],icons=icons,action=dict(default_popup='popup.html',default_icon=icons),content_scripts=[dict(matches=matches,js=['settings.js','feed.js'])])
for browser in ['Chromium','Firefox']:
    if browser=='Firefox':
        manifest['browser_specific_settings']=dict(gecko=dict(id='{cc1ca147-bd22-41ae-b7e1-8d622c6fd503}',strict_min_version='142.0',data_collection_permissions=dict(required=['none'])))
    data=json.dumps(manifest,indent=2)
    if browser=='Chromium': (root/'manifest.json').write_text(data)
    with zipfile.ZipFile('ReelFlow-'+browser+'.zip','w',8) as z:
        z.writestr('manifest.json',data)
        for file in root.iterdir():
            if file.name!='manifest.json': z.write(file,file.name)
