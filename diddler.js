// server.js
const express = require("express");
const fetch = require("node-fetch"); // node-fetch@2
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const AUTOJOINER_DELAY_SEC = 2;      // Delay para /Autojoiner (2s)
const WEBHOOK_DELAY_SEC = 3.5;       // Delay para webhooks (3.5s = 2s + 1.5s)
// ══════════════════════════════════════════════════════════════════════

// ======== CONFIG ========
const AUTOJOINER_KEY = "ezputonigga";
const AUTOJOINER_BUFFER_CLEAN_SEC = 120;

// ======== WEBHOOKS ========
const WEBHOOKS = {
  "1-9.9":      "",
  "10-49.9":    "https://discord.com/api/webhooks/1450870605275467898/yeuvvBVve0-KbjXh2Xy8cE_kLGDvMa8Tj-VYA8PalpAR1OQ5aPFXRvJgQDKPwqsM2GKB",
  "50-99.9":    "https://discord.com/api/webhooks/1450870650259374266/VInbyIwMZXGR4A4UtNz-NPJqxcoJvML6dROwkzFGN_mTG-xsemmogsUW1ggIzCFK22N_",
  "100-399.9":  "https://discord.com/api/webhooks/1450870711055814676/zFVSgiI6Wuico4rIbDVatyAY46xmHEPW7yDmoGpdM07YJpzlLgdezq-OIqPderLy1HuN",
  "400-999.9":  "https://discord.com/api/webhooks/1450870753934184595/70LqNZidrtTHidkkux1v1kwqgLPBXHFVCkibCI3WWOHgvN9ajgUJb8NdXvuQxkZZJhcS",
  "1b+":        "https://discord.com/api/webhooks/1450870795890065469/lU-5o9gDAMdpxIOZsDJGojIt8XLtpHcsa8cCuEwV01oJ1hFNkyPEriAFNFBCc1w7PdWS"
};

const ROLE_MENTIONS = {
  "1-9.9":      "",
  "10-49.9":    "<@&1450883478445883524>",
  "50-99.9":    "<@&1450883529797009602>",
  "100-399.9":  "<@&1450883559060541542>",
  "400-999.9":  "<@&1450883583852937216>",
  "1b+":        "<@&1450883611321565396>"
};


const HIGHLIGHT_WEBHOOK = "https://discord.com/api/webhooks/1448781367860002990/OixaqpF9EAp6esK7W2vQeVdDn0j_Ow8-6PNX--Ss4wbRHMMlW8fSRiA0mIAaGlbOESe9";

// ======== PRIORITY NAMES ======
const PRIORITY_NAMES = [
  "La Taco Combinasion","La Secret Combinasion","Tang Tang Keletang",
  "Chipso and Queso","Garama and Madundung","La Casa Boo","Tictac Sahur",
  "Spooky and Pumpky","Dragon Cannelloni","Meowl","Strawberry Elephant",
  "Burguro And Fryuro","Ketchuru and Musturu","La Supreme Combinasion",
  "Ketupat Kepat","Capitano Moby","Headless Horseman","Money Money Puggy",
  "Spaghetti Tualetti","Nuclearo Dinossauro","Tralaledon","Los Hotspotsitos",
  "Chillin Chili","Los Primos","Los Tacoritas","Los Spaghettis",
  "Fragrama and Chocrama","Celularcini Viciosini"
];

// ======== THUMBNAILS ======
const BRAINROT_THUMBNAILS = {
  "Strawberry Elephant": "https://static.wikia.nocookie.net/stealabr/images/5/58/Strawberryelephant.png",
  "Meowl": "https://static.wikia.nocookie.net/stealabr/images/b/b8/Clear_background_clear_meowl_image.png",
  "Dragon Cannelloni": "https://static.wikia.nocookie.net/stealabr/images/0/02/Dragoncanneloni.png",
  "Garama and Madundung": "https://static.wikia.nocookie.net/stealabr/images/e/ee/Garamadundung.png",
  "Burguro and Fryuro": "https://static.wikia.nocookie.net/stealabr/images/6/65/Burguro-And-Fryuro.png",
  "La Secret Combinasion": "https://static.wikia.nocookie.net/stealabr/images/f/f2/Lasecretcombinasion.png",
  "Tang Tang Keletang": "https://static.wikia.nocookie.net/stealabr/images/c/ce/TangTangVfx.png",
  "Tictac Sahur": "https://static.wikia.nocookie.net/stealabr/images/6/6f/Time_moving_slow.png",
  "Chipso and Queso": "https://static.wikia.nocookie.net/stealabr/images/f/f8/Chipsoqueso.png",
  "Spooky and Pumpky": "https://static.wikia.nocookie.net/stealabr/images/d/d6/Spookypumpky.png",
  "Nuclearo Dinossauro": "https://static.wikia.nocookie.net/stealabr/images/9/99/THERE_ARE_BUGS_UNDER_YOUR_SKIN.png",
  "Spaghetti Tualetti": "https://static.wikia.nocookie.net/stealabr/images/b/b8/Spaghettitualetti.png",
  "Ketchuru and Musturu": "https://static.wikia.nocookie.net/stealabr/images/1/14/Ketchuru.png",
  "Ketupat Kepat": "https://static.wikia.nocookie.net/stealabr/images/a/ac/KetupatKepat.png",
  "La Casa Boo": "https://static.wikia.nocookie.net/stealabr/images/d/de/Casa_Booo.png",
  "Money Money Puggy": "https://static.wikia.nocookie.net/stealabr/images/0/09/Money_money_puggy.png",
  "Headless Horseman": "https://static.wikia.nocookie.net/stealabr/images/f/f3/Headlesshorsemancool.png",
  "La Supreme Combinasion": "https://static.wikia.nocookie.net/stealabr/images/5/52/SupremeCombinasion.png",
  "La Taco Combinasion": "https://cdn.discordapp.com/attachments/1434317271949639842/1434833778580131925/Latacocombi.webp",
  "Chillin Chili": "https://cdn.discordapp.com/attachments/1434317271949639842/1434834419570577408/Chilin.png",
  "Tralaledon": "https://cdn.discordapp.com/attachments/1434317271949639842/1434834728451571733/Brr_Brr_Patapem.webp",
  "Eviledon": "https://cdn.discordapp.com/attachments/1434317271949639842/1434834937302880256/Eviledonn.png",
  "Esok Sekolah": "https://cdn.discordapp.com/attachments/1434317271949639842/1434835137278906368/EsokSekolah2.png",
  "Celularcini Viciosini": "https://cdn.discordapp.com/attachments/1434317271949639842/1434835501969313873/DO_NOT_GRAB_MY_PHONE212121.webp",
  "La Spooky Grande": "https://cdn.discordapp.com/attachments/1434317271949639842/1434835711395106876/Spooky_Grande.png",
  "Los Spooky Combinasionas": "https://cdn.discordapp.com/attachments/1434317271949639842/1434835980044468275/Lospookycombi.webp",
  "Los 67": "https://cdn.discordapp.com/attachments/1434317271949639842/1434836206155468800/Los-67.png",
  "Los Bros": "https://static.wikia.nocookie.net/stealabr/images/5/53/BROOOOOOOO.png",
  "Los Combinasionas": "https://static.wikia.nocookie.net/stealabr/images/3/36/Stop_taking_my_chips_im_just_a_baybeh.png",
  "Chicleteira Bicicleteira": "https://static.wikia.nocookie.net/stealabr/images/5/5a/Chicleteira.png",
  "Los Primos": "https://static.wikia.nocookie.net/stealabr/images/9/96/LosPrimos.png",
  "Las Sis": "https://static.wikia.nocookie.net/stealabr/images/e/e8/Las_Sis.png",
  "67": "https://static.wikia.nocookie.net/stealabr/images/8/83/BOIIIIIII_SIX_SEVEN_%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82%F0%9F%98%82.png",
  "Los Nooo My Hotpotsitos": "https://static.wikia.nocookie.net/stealabr/images/c/cb/LosNooMyHotspotsitos.png",
  "Spooky and Pumpky": "https://static.wikia.nocookie.net/stealabr/images/d/d6/Spookypumpky.png",
  "Mieteteira Bicicleteira": "https://static.wikia.nocookie.net/stealabr/images/6/6d/24_sin_t%C3%ADtulo_20251023155436.png",
  "Los Mobilis": "https://static.wikia.nocookie.net/stealabr/images/2/27/Losmobil.png",
  "La Grande Combinasion": "https://static.wikia.nocookie.net/stealabr/images/d/d8/Carti.png",
  "Orcaledon": "https://static.wikia.nocookie.net/stealabr/images/a/a6/Orcaledon.png",
  "Los Tacoritas": "https://static.wikia.nocookie.net/stealabr/images/4/40/My_kids_will_also_rob_you.png",
  "Los Chicleteiras": "https://static.wikia.nocookie.net/stealabr/images/5/5a/Los_ditos.png",
  "W or L": "https://static.wikia.nocookie.net/stealabr/images/2/28/Win_Or_Lose.png",
  "Los Hotspotsitos": "https://static.wikia.nocookie.net/stealabr/images/6/69/Loshotspotsitos.png",
  "Los Spaghettis": "https://static.wikia.nocookie.net/stealabr/images/d/db/LosSpaghettis.png",
  "La Supreme Combinasion": "https://static.wikia.nocookie.net/stealabr/images/5/52/SupremeCombinasion.png",
  "Tacorita Bicicleta": "https://static.wikia.nocookie.net/stealabr/images/1/14/Gonna_rob_you_twin.png",
  "Los Puggies": "https://static.wikia.nocookie.net/stealabr/images/c/c8/LosPuggies2.png",
  "Fragrama and Chocrama": "https://static.wikia.nocookie.net/stealabr/images/5/56/Fragrama.png",
  "Swag Soda": "https://static.wikia.nocookie.net/stealabr/images/9/9f/Swag_Soda.png",
  "Lavadorito Spinito": "https://static.wikia.nocookie.net/stealabr/images/f/ff/Lavadorito_Spinito.png",
  "Capitano Moby": "https://static.wikia.nocookie.net/stealabr/images/e/ef/Moby.png"
};

// ======== IN-MEMORY STRUCTURES ========
let serverBuffers = {};       // { jobId: { brainrots: [], receivedAt: timestamp } }
let highlightBuffer = [];
let sentMessages = new Set();
let autoJoinQueue = [];
let jobBestMap = {};

// ======== ESTRUCTURAS PARA DELAYS ========
let secretServers = [];              // /secret - SIN DELAY (inmediato)
let autoJoinerServers = [];          // /Autojoiner - CON DELAY de 2s
let pendingAutojoiner = [];          // Buffer temporal antes de pasar a autoJoinerServers

const AUTOJOINER_MAX_BUFFER = 5000;

// ======== LIMPIEZA ========
setInterval(() => { sentMessages.clear(); console.log("🧹 Limpieza cache duplicados"); }, 15*60*1000);
setInterval(() => { 
  autoJoinerServers = []; 
  secretServers = [];
  console.log(`🧹 Limpieza autoJoinerServers y secretServers`); 
}, AUTOJOINER_BUFFER_CLEAN_SEC*1000);

// ======== HELPERS ========
async function sendEmbed(webhook, content, embed, uniqueKey) {
  const now = new Date().toLocaleTimeString("es-ES",{hour12:false});
  if(!webhook || webhook.trim() === ""){ console.log(`[${now}] ⏭️ Webhook vacío, saltando: ${embed.title}`); return; }
  if(uniqueKey && sentMessages.has(uniqueKey)){ console.log(`[${now}] ⚠️ Duplicado: ${uniqueKey}`); return; }
  if(uniqueKey) sentMessages.add(uniqueKey);
  try {
    await fetch(webhook,{ method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ content: content||" ", embeds:[embed] })});
    console.log(`[${now}] ✅ Enviado: ${embed.title} (${uniqueKey||"no-key"})`);
  } catch(err){ console.error(`[${now}] ❌ Error:`, err); }
}

function getPriorityBrainrot(brainrots){
  if(!brainrots || brainrots.length===0) return null;
  const priorityList = brainrots.filter(b=>PRIORITY_NAMES.includes(b.name));
  if(priorityList.length===0) return null;
  priorityList.sort((a,b)=>b.value-a.value);
  return priorityList[0];
}

function getThumbnail(brainrots){
  if(!brainrots || brainrots.length===0) return null;
  const priority = getPriorityBrainrot(brainrots);
  if(priority && BRAINROT_THUMBNAILS[priority.name]) return BRAINROT_THUMBNAILS[priority.name];
  const withThumb = brainrots.filter(b=>BRAINROT_THUMBNAILS[b.name]);
  if(withThumb.length===0) return null;
  withThumb.sort((a,b)=>b.value-a.value);
  return BRAINROT_THUMBNAILS[withThumb[0].name];
}

// ======== DETERMINAR TIER (basado en valor)
function determineTier(value) {
  if (value >= 1 && value < 10) return "1-9.9";
  else if (value >= 10 && value < 50) return "10-49.9";
  else if (value >= 50 && value < 100) return "50-99.9";
  else if (value >= 100 && value < 400) return "100-399.9";
  else if (value >= 400 && value < 1000) return "400-999.9";
  else if (value >= 1000) return "1b+";
  return null;
}

// ======== FUNCIÓN PARA PROCESAR Y ENVIAR UN SERVIDOR A WEBHOOKS ========
async function processAndSendServer(jobId) {
  const bufferData = serverBuffers[jobId];
  if (!bufferData || !bufferData.brainrots || bufferData.brainrots.length === 0) {
    delete serverBuffers[jobId];
    return;
  }

  const buffer = bufferData.brainrots;
  const promises = [];

  // ENCONTRAR EL BRAINROT MÁS ALTO DEL SERVIDOR
  let maxBrainrot = null;
  for (let b of buffer) {
    if (!maxBrainrot || b.value > maxBrainrot.value) {
      maxBrainrot = b;
    }
  }

  if (!maxBrainrot) {
    delete serverBuffers[jobId];
    return;
  }

  // DETERMINAR TIER SEGÚN EL BRAINROT MÁS ALTO
  const tierKey = determineTier(maxBrainrot.value);
  if (!tierKey) {
    delete serverBuffers[jobId];
    return;
  }

  // ORDENAR POR VALOR DESCENDENTE
  buffer.sort((a, b) => b.value - a.value);

  // CONSTRUIR EMBED
  const lines = [`🤑`];
  for (let i = 0; i < buffer.length; i++) {
    let line = `**${buffer[i].name} — ${buffer[i].gen}**`;
    if (i === 0 && tierKey !== "1-9.9") line = `🥇 **__${buffer[i].name} — ${buffer[i].gen}__**`;
    lines.push(line);
  }
  lines.push(`\n👥 **Players:** ${buffer[0].players}`);

  const priority = getPriorityBrainrot(buffer);

  const embed = {
    title: priority ? `⚡ ${priority.name} — ${priority.gen}` : `🌌 Nova Notifier`,
    description: lines.join("\n"),
    color:
      tierKey === "1-9.9" ? 0x00AEEF :   // Azul
      tierKey === "10-49.9" ? 0x00FF00 :   // Verde
      tierKey === "50-99.9" ? 0xFFA500 :   // Naranja
      tierKey === "100-399.9" ? 0xFF0000 :  // Rojo
      tierKey === "400-999.9" ? 0xFF00FF :  // Magenta
      0xFFD700,                              // Oro para 1b+
    footer: { text: `© Made by Kyurem • Nova Notifier` },
    timestamp: new Date(buffer[0].timestamp * 1000).toISOString(),
    thumbnail: { url: getThumbnail(buffer) }
  };

  const namesKey = buffer.map(b => `${b.name}-${b.gen}`).sort().join("_");
  const key = `main_${jobId}_${tierKey}_${namesKey}`;
  promises.push(sendEmbed(WEBHOOKS[tierKey], ROLE_MENTIONS[tierKey], embed, key));

  // ======== HIGHLIGHT FILTER 50+ ========
  if (maxBrainrot.value >= 50) {
    const highlightLines = buffer.map(b => `**${b.name} — ${b.gen}**`);
    highlightLines.push(`\n👥 **Players:** ${buffer[0].players}`);

    const priorityForHighlight = getPriorityBrainrot(buffer);

    const highlightEmbed = {
      title: priorityForHighlight
        ? `🌟 ${priorityForHighlight.name} — ${priorityForHighlight.gen}`
        : `🌟 ${maxBrainrot.name} — ${maxBrainrot.gen}`,
      description: highlightLines.join("\n"),
      color: 16766720,
      footer: { text: `Nova Highlights` },
      timestamp: new Date(buffer[0].timestamp * 1000).toISOString(),
      thumbnail: { url: getThumbnail(buffer) }
    };

    const highlightKey = `highlight_${jobId}_${buffer.map(b => `${b.name}-${b.gen}`).sort().join("_")}`;
    promises.push(sendEmbed(HIGHLIGHT_WEBHOOK, " ", highlightEmbed, highlightKey));
  }

  // Limpiar el buffer de este servidor
  delete serverBuffers[jobId];

  await Promise.all(promises);
}

// ======== LOOP: Mover de pendingAutojoiner a autoJoinerServers después de 2s ========
setInterval(() => {
  const now = Date.now();
  const autojoinerDelayMs = AUTOJOINER_DELAY_SEC * 1000;

  // Filtrar los que ya cumplieron el delay de 2s
  const ready = pendingAutojoiner.filter(item => now - item.addedAt >= autojoinerDelayMs);
  const notReady = pendingAutojoiner.filter(item => now - item.addedAt < autojoinerDelayMs);

  // Mover los listos a autoJoinerServers
  for (const item of ready) {
    if (autoJoinerServers.length < AUTOJOINER_MAX_BUFFER) {
      autoJoinerServers.push(item.data);
      console.log(`⏰ [2s] ${item.data.jobId} disponible en /Autojoiner`);
    }
  }

  // Actualizar pendingAutojoiner con los que aún no están listos
  pendingAutojoiner = notReady;
}, 100); // Revisar cada 100ms

// ======== LOOP: Enviar a webhooks después de 3.5s ========
setInterval(async () => {
  const now = Date.now();
  const webhookDelayMs = WEBHOOK_DELAY_SEC * 1000;

  for (const jobId in serverBuffers) {
    const bufferData = serverBuffers[jobId];
    if (!bufferData) continue;

    // Verificar si ya pasó el delay de 3.5s desde que se recibió
    if (now - bufferData.receivedAt >= webhookDelayMs) {
      console.log(`⏰ [3.5s] Delay completado para ${jobId}, enviando a webhooks...`);
      processAndSendServer(jobId);
    }
  }
}, 200); // Revisar cada 200ms

// ======== ENDPOINTS ========

app.post("/add-server", (req, res) => {
  try {
    const { jobId, players, brainrots, timestamp } = req.body;
    if (!brainrots || !Array.isArray(brainrots) || brainrots.length === 0) return res.sendStatus(400);
    if (!jobId) return res.status(400).json({ error: "missing jobId" });

    const now = Date.now();

    // Inicializar buffer para webhooks si no existe
    if (!serverBuffers[jobId]) {
      serverBuffers[jobId] = {
        brainrots: [],
        receivedAt: now  // Marca de tiempo cuando llegó el primer brainrot
      };
    }

    for (let b of brainrots) {
      let tier = (b.tier || "").toLowerCase();
      
      // ======== /secret - SIN DELAY (inmediato) ========
      if (b.value >= 10 && secretServers.length < AUTOJOINER_MAX_BUFFER) {
        secretServers.push({
          jobId,
          numericMPS: b.value,
          name: b.name,
          gen: b.gen,
          players: players || 0,
          brainrots,
          detectedAt: new Date().toISOString()
        });
      }
      
      // ======== /Autojoiner - CON DELAY de 2s ========
      if (b.value >= 10) {
        pendingAutojoiner.push({
          addedAt: now,
          data: {
            jobId,
            numericMPS: b.value,
            name: b.name,
            gen: b.gen,
            players: players || 0,
            brainrots,
            detectedAt: new Date().toISOString()
          }
        });
      }
      
      // Buffer para webhooks (con delay de 3.5s)
      serverBuffers[jobId].brainrots.push({
        serverId: jobId,
        name: b.name,
        gen: b.gen,
        value: b.value,
        tier: tier,
        players: players || 0,
        timestamp: Math.floor(Date.now() / 1000)
      });
      
      // HighlightBuffer
      if (tier && WEBHOOKS[tier] && b.value >= 50) highlightBuffer.push(b);
      
      // AutoJoinQueue
      const existing = jobBestMap[jobId];
      if (!existing || b.value > (existing.value || 0)) {
        jobBestMap[jobId] = {
          jobId,
          name: b.name,
          ms: b.gen,
          value: b.value,
          players: players || 0,
          timestamp: Math.floor(Date.now() / 1000)
        };
        if (!autoJoinQueue.some(e => e.jobId === jobId)) {
          autoJoinQueue.push(jobBestMap[jobId]);
        } else {
          autoJoinQueue = autoJoinQueue.map(e => e.jobId === jobId ? jobBestMap[jobId] : e);
        }
      }
    }
    
    console.log(`📩 Recibido ${jobId} | ${brainrots.length} brainrots | ${players} jugadores`);
    console.log(`   → /secret: inmediato | /Autojoiner: ${AUTOJOINER_DELAY_SEC}s | Webhooks: ${WEBHOOK_DELAY_SEC}s`);
    return res.sendStatus(200);
  } catch (err) {
    console.error("add-server error:", err);
    return res.sendStatus(500);
  }
});

// ======== /Autojoiner - CON DELAY de 2s ========
app.get("/Autojoiner", (req, res) => res.json(autoJoinerServers.slice()));

// ======== /secret - SIN DELAY (inmediato) ========
app.get("/secret", (req, res) => res.json(secretServers.slice()));

// ======== Otros endpoints existentes ========
app.get("/get-server", (req, res) => {
  if (!autoJoinQueue || autoJoinQueue.length === 0) return res.status(404).json({ error: "no servers available" });
  const entry = autoJoinQueue.shift();
  if (entry && entry.jobId) delete jobBestMap[entry.jobId];
  return res.json(entry);
});

app.get("/get-servers", (req, res) => res.json({
  job_ids: autoJoinQueue.map(e => ({ jobId: e.jobId, name: e.name, ms: e.ms, players: e.players }))
}));

// Status
app.get("/status", (req, res) => res.json({
  serverBuffers: Object.keys(serverBuffers).length,
  highlightBuffered: highlightBuffer.length,
  queuedForAutoJoin: autoJoinQueue.length,
  sentMessagesCacheSize: sentMessages.size,
  autoJoinerBuffered: autoJoinerServers.length,
  secretBuffered: secretServers.length,
  pendingAutojoiner: pendingAutojoiner.length,
  delays: {
    autojoinerDelaySec: AUTOJOINER_DELAY_SEC,
    webhookDelaySec: WEBHOOK_DELAY_SEC
  }
}));

// Add pool
app.post("/add-pool", (req, res) => {
  const data = req.body;
  if (!data || !Array.isArray(data.servers)) return res.status(400).json({ error: "missing 'servers' array" });
  let added = 0;
  for (const j of data.servers) {
    if (!j) continue;
    if (!jobBestMap[j] && !autoJoinQueue.some(e => e.jobId === j)) {
      const entry = { jobId: j, name: null, ms: null, value: 0, players: 0, timestamp: Math.floor(Date.now() / 1000) };
      jobBestMap[j] = entry;
      autoJoinQueue.push(entry);
      added++;
    }
  }
  return res.json({ added });
});

// ======== START SERVER ========
app.listen(PORT, () => {
  console.log(`✅ API corriendo en puerto ${PORT}`);
  console.log(`⏱️ Configuración de delays:`);
  console.log(`   → /secret: 0s (inmediato)`);
  console.log(`   → /Autojoiner: ${AUTOJOINER_DELAY_SEC}s`);
  console.log(`   → Webhooks: ${WEBHOOK_DELAY_SEC}s`);
});
