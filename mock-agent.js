const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    console.log("starting...");
    await sleep(300);
    console.log("first chunk");
    await sleep(300);
    console.log("second chunk");
    await sleep(300);
    console.log("final chunk");
}

main();