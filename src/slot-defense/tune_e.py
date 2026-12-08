import asyncio, sys, statistics
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(); pg.on("pageerror",lambda e: print("PAGEERR",e))
        await pg.goto("file:///home/claude/slot/slot-defense.html"); await pg.wait_for_timeout(500)
        await pg.add_script_tag(path="/home/claude/slot/sim.js")
        if sys.argv[1]: await pg.evaluate(sys.argv[1])
        N=int(sys.argv[2]); out=[]
        for acc in [float(a) for a in sys.argv[3].split(",")]:
            r=await pg.evaluate(f"SIM({acc},{N},{{mode:'endless',maxW:60}})")
            ws=sorted(x['w'] for x in r); out.append(f"{int(acc*100)}%: 중앙 {statistics.median(ws)} (범위 {ws[0]}~{ws[-1]})")
        print(sys.argv[1] or "현재", "|", " · ".join(out))
        await b.close()
asyncio.run(main())
