// Mistral API Key (gsk_... ba mistral key to iat quotation mark-or majot bohawok)
const API_KEY = "Ud6cjwlzMuo1gU5LOioJNsaCENwBRTaL"; 
let voiceEnabled = true;

// 1. THREE.JS 3D CANVAS (BACKGROUND)
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const pointLight = new THREE.PointLight(0x00d2ff, 1.8);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// 3D Veda Mesh Group
const avatarGroup = new THREE.Group();

const headGeo = new THREE.SphereGeometry(1.5, 32, 32);
const headMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.8 });
const head = new THREE.Mesh(headGeo, headMat);
avatarGroup.add(head);

const eyeGeo = new THREE.SphereGeometry(0.2, 16, 16);
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
leftEye.position.set(-0.5, 0.3, 1.3);
avatarGroup.add(leftEye);

const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
rightEye.position.set(0.5, 0.3, 1.3);
avatarGroup.add(rightEye);

const mouthGeo = new THREE.BoxGeometry(0.6, 0.1, 0.1);
const mouthMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
const mouth = new THREE.Mesh(mouthGeo, mouthMat);
mouth.position.set(0, -0.5, 1.35);
avatarGroup.add(mouth);

const ringGeo = new THREE.TorusGeometry(2.2, 0.03, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x007bff, wireframe: true });
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = Math.PI / 2;
avatarGroup.add(ring);

scene.add(avatarGroup);

// Render Animation Loop
let clock = new THREE.Clock();
let isSpeaking = false;

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  avatarGroup.position.y = Math.sin(elapsedTime * 2) * 0.15;
  avatarGroup.rotation.y = Math.sin(elapsedTime * 0.5) * 0.2;
  ring.rotation.z += 0.008;

  if (isSpeaking) {
    mouth.scale.y = 1 + Math.abs(Math.sin(elapsedTime * 20)) * 4;
  } else {
    mouth.scale.set(1, 1, 1);
  }

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 2. LIVE WEB SEARCH FUNCTION (ChatGPT Capability)
async function fetchWebSearch(query) {
  try {
    const res = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`);
    const data = await res.json();
    if (data.AbstractText) {
      return data.AbstractText;
    } else if (data.RelatedTopics && data.RelatedTopics.length > 0 && data.RelatedTopics[0].Text) {
      return data.RelatedTopics[0].Text;
    }
  } catch (e) {
    console.log("Web search failed", e);
  }
  return "";
}

// 3. CHATGPT-STYLE AI MESSAGING LOGIC
async function sendMessage() {
  const inputEl = document.getElementById("user-input");
  const text = inputEl.value.trim();
  if (!text) return;

  appendMessage(text, "user");
  inputEl.value = "";

  const botDiv = appendMessage("Thinking...", "bot");

  // Perform a background web search for real-time local/general questions
  let webContext = await fetchWebSearch(text);

  let systemPrompt = `Your name is Veda. You are a smart 3D AI Assistant like ChatGPT.
  Rules:
  1. ALWAYS respond directly, naturally, and helpfully.
  2. NEVER say "I don't have database access" or "I am an AI without real-time internet access".
  3. Use the provided web context to help answer accurately if relevant context is present.`;

  if (webContext) {
    systemPrompt += `\nWeb Info: ${webContext}`;
  }

  try {
    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "mistral-small-latest",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text }
        ]
      })
    });

    const data = await response.json();
    
    if (data.error) {
      botDiv.innerText = "Error: " + data.error.message;
      return;
    }

    const replyText = data.choices[0].message.content;
    botDiv.innerText = replyText;
    speakText(replyText);

  } catch (err) {
    botDiv.innerText = "Error: API Key ba Network check korok!";
    console.error(err);
  }
}

function speakText(text) {
  if (!('speechSynthesis' in window) || !voiceEnabled) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.onstart = () => { isSpeaking = true; };
  utterance.onend = () => { isSpeaking = false; };
  utterance.onerror = () => { isSpeaking = false; };
  window.speechSynthesis.speak(utterance);
}

function appendMessage(text, sender) {
  const box = document.getElementById("chat-box");
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  div.innerText = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function handleKeyPress(e) {
  if (e.key === "Enter") sendMessage();
}

function toggleVoice() {
  voiceEnabled = !voiceEnabled;
  const btn = document.getElementById("voice-btn");
  btn.innerText = voiceEnabled ? "🔊 Voice On" : "🔇 Voice Off";
  if (!voiceEnabled) {
    window.speechSynthesis.cancel();
    isSpeaking = false;
  }
}
