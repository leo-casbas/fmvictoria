const FIXED_ID = "fmvictoria";  // ← ESTUDIO

let localStream;
let peer;
let currentCall;

async function activarMicofono() {
    const log = document.getElementById('error-log');
    const idDisplay = document.getElementById('my-id');
    const status = document.getElementById('status');

    log.style.display = 'none';
    status.style.display = 'none';

    try {
        localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        document.getElementById('setup').style.display = 'none';
        document.getElementById('panel').style.display = 'block';

        peer = new Peer(FIXED_ID, {
            host: '0.peerjs.com',
            port: 443,
            secure: true,
            debug: 2
        });

        peer.on('open', (id) => {
            idDisplay.innerText = `✅ ${id}`;
            status.style.display = 'block';
            status.innerText = '🟢 Listo para recibir llamadas del REMOTO';
        });

        peer.on('error', (err) => {
            log.style.display = 'block';
            log.innerText = `❌ Error: ${err.type}`;
            
            if (err.type === "unavailable-id") {
                idDisplay.innerText = `🚫 ID "${FIXED_ID}" YA ESTÁ EN USO`;
                alert('Cierra otras pestañas o dispositivos con este ID');
            }
        });

        peer.on('call', (call) => {
            if (confirm(`📞 Llamada entrante de "${call.peer}"\n¿Aceptar?`)) {
                call.answer(localStream);
                gestionarStream(call);
                status.innerText = `🔴 En llamada con ${call.peer}`;
            } else {
                call.close();
            }
        });

    } catch (e) {
        alert("❌ Error de micrófono. Revisa permisos.");
    }
}

function realizarLlamada() {
    const idDestino = document.getElementById('peer-id').value.trim();
    if (!idDestino || idDestino === FIXED_ID) {
        alert("❌ Usa un ID diferente al tuyo (ej: 'remoto')");
        return;
    }

    if (!peer || peer.disconnected) {
        alert("⏳ Espera a que se conecte primero");
        return;
    }

    const call = peer.call(idDestino, localStream);
    gestionarStream(call);
}

function gestionarStream(call) {
    currentCall = call;

    call.on('stream', (remoteStream) => {
        let audio = document.getElementById('remote-audio');
        if (!audio) {
            audio = document.createElement('audio');
            audio.id = 'remote-audio';
            audio.autoplay = true;
            audio.controls = true;
            audio.setAttribute('playsinline', '');
            document.getElementById('audios').appendChild(audio);
        }
        audio.srcObject = remoteStream;
    });

    call.on('close', () => {
        document.getElementById('remote-audio')?.remove();
        document.getElementById('status').innerText = '🟢 Listo para llamadas';
        currentCall = null;
    });
}
