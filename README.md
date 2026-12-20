# ReelFlow

[Download ReelFlow and view installation instructions](https://brke123.github.io/ReelFlow/)

Automatically advance Instagram Reels, YouTube Shorts, Facebook Reels and TikTok videos in desktop Chrome and Brave. Choose video completion or a timer, set a delay and enable each platform separately.

![ReelFlow popup](Preview.png)

## Install for free

1. Choose **Code → Download ZIP** on GitHub and extract the archive to a permanent folder.
2. Open `brave://extensions` or `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the inner `ReelFlow` folder containing `manifest.json`.
4. Refresh your feed, start a video and enable **Auto-scroll** in the extension popup.

Press **Alt + Shift + R** in a feed to toggle auto-scroll. Turn off the site's own auto-scroll to avoid double skips. For manual updates, replace the contents of the same folder and click Reload on the extensions page.

## Privacy and compatibility

Preferences stay in local browser storage. See the [privacy policy](PRIVACY.md). Site access allows ReelFlow to detect navigation into feeds. Site layout changes and localized controls can affect navigation and comment detection. Disable scrolling manually if needed.

Version 1.0.1 was tested on simulated feeds with mocked browser APIs. Live compatibility is unverified.

## Development

No build is required for Chrome or Brave. Edit the files in `ReelFlow/` and reload the extension. Run `python3 build.py` with Python 3.12 to regenerate the manifests and package both Chromium and Firefox ZIPs. Edit manifest settings in build.py because it overwrites the Chromium manifest. For the simulated tests install Playwright for Python and Chromium at /usr/bin/chromium, then run `python3 test.py`.

## License

ReelFlow is available under the [MIT License](LICENSE).
