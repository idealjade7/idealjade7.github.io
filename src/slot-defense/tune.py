import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(); pg.on("pageerror",lambda e: print("PAGEERR",e))
        await pg.goto("file:///home/claude/slot/slot-defense.html"); await pg.wait_for_timeout(500)
        await pg.add_script_tag(path="/home/claude/slot/sim.js")
        if len(sys.argv)>1: await pg.evaluate(sys.argv[1])
        N=int(sys.argv[2]) if len(sys.argv)>2 else 16
        res=[]
        for acc in [0.7,0.8,0.9,1.0]:
            r=await pg.evaluate(f"SIM({acc},{N})"); c=sum(1 for x in r if x['w']=="CLEAR"); res.append(f"{int(acc*100)}%:{c}/{N}")
        print(sys.argv[1] if len(sys.argv)>1 else "base", "|", " ".join(res))
        await b.close()
asyncio.run(main())
