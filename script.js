// Frontend-only version (GitHub Pages compatible)
// WARNING: If the API blocks browser requests (CORS), this will not work without a backend proxy.

const api = "https://zefame-free.com/api_free.php";

function log(msg) {
    let box = document.getElementById("log");
    box.innerHTML += msg + "<br>";
    box.scrollTop = box.scrollHeight;
}

// Load services
async function loadServices() {
    let url = api + "?action=config";

    try {
        let res = await fetch(url);
        let data = await res.json();

        let services = data?.data?.tiktok?.services || [];
        let select = document.getElementById("serviceList");

        services.forEach(s => {
            let name = s.name;
            let opt = document.createElement("option");
            opt.value = s.id;
            opt.textContent = name + (s.available ? " (WORKING)" : " (DOWN)");
            select.appendChild(opt);
        });

    } catch(err) {
        log("Error loading services: " + err);
    }
}

loadServices();

async function startBoost() {
    let service = document.getElementById("serviceList").value;
    let link = document.getElementById("videoLink").value;

    log("Checking video ID...");

    // Get video ID
    let checkURL = api + "?action=checkVideoId";
    let fd = new FormData();
    fd.append("action","checkVideoId");
    fd.append("link", link);

    let check = await fetch("https://zefame-free.com/api_free.php?", {
        method:"POST",
        body: fd
    });

    let out = await check.json();
    let videoId = out?.data?.videoId;
    log("Video ID: " + videoId);

    // Loop orders
    async function loop() {
        let fd2 = new FormData();
        fd2.append("service", service);
        fd2.append("link", link);
        fd2.append("uuid", crypto.randomUUID());
        fd2.append("videoId", videoId);

        let res = await fetch(api + "?action=order", {
            method:"POST",
            body: fd2
        });

        let result = await res.json();
        log(JSON.stringify(result));

        let wait = result?.data?.nextAvailable;

        if (wait && wait > Date.now()/1000) {
            let delay = wait - (Date.now()/1000);
            log("Waiting " + Math.round(delay) + " sec...");
            setTimeout(loop, delay*1000);
        } else {
            setTimeout(loop, 2000);
        }
    }

    loop();
}
