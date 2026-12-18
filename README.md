# NovaBank Hash Avalanche Lab

A browser-only starter for **Test the Hash Avalanche Effect**. Compare the exact approved payout record with your own edits. The lab uses the browser’s built-in SHA-256 function. Inputs and review notes stay in the tab. Use fictional data only.

## Open the lab

Use the [hosted lab](https://kalvium-program.github.io/blockchain-hash-avalanche-starter/) if available. No account, wallet, or code edits required.

Offline alternative: download **Code → Download ZIP** from the repository, extract it, and open `index.html` in a current browser. If the browser blocks the hash function on local files and you already have Python 3, open a terminal in the extracted folder and run:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

On Windows, use `py -3` in place of `python3` if that is your installed launcher. Open `http://127.0.0.1:8765` in your browser. This server only serves the files on your own computer. Stop it with Ctrl+C when done. The lab needs no other software or packages.

## Use it

Select a task, copy the approved record into the incoming field, make the change from the assignment, then select **Compare SHA-256**. Inputs are processed as UTF-8 bytes without trimming. The lab counts differing bit positions in the two 256-bit digests. For different-length inputs it reports **Different lengths** rather than inventing a bit count. Values are not saved when you reload, so take each screenshot before moving on.
