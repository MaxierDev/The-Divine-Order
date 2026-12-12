var LAYERS = [
    {
        name: "Basic ASCII", 
        ranges: [[0x20, 0x7E]] }, 
    {
        name: "Basic ASCII & Extended Latin", 
        ranges: [[0x20, 0x24F]] }, 
    {
        name: "Mathematical, Technical & Alchemical Symbols", 
        ranges: [[0x2200, 0x23FF], [0x27C0, 0x27EF], [0x2980, 0x2AFF], [0x1D400, 0x1D7FF], [0x1F700, 0x1F77F]]},
    {
        name: "Box Drawing, Block Elements & Braille",
        ranges: [[0x2500, 0x259F], [0x2800, 0x28FF]],},
    {
        name: "Ancient & Historic Scripts", 
        assignedOnly: true,
        ranges: [[0x16A0, 0x16FF], [0x10000, 0x1345F]]}, 
    {
        name: "Global Living Scripts", 
        assignedOnly: true,
        ranges: [[0x20, 0xD7FF], [0x20000, 0x323AF]]}, 
    {
        name: "Emojis", 
        ranges: [[0x2600, 0x27BF], [0x1F300, 0x1FAFF], [0xFE0F, 0xFE0F]]},
    {
        name: "Adversarial Unicode & Control Characters",
        
        ranges: [[0x0, 0x1F], [0x7F, 0x9F], [0x300, 0x36F], [0x200B, 0x200F], [0x202A, 0x202E], [0xE0000, 0xE007F]]},
    {
        name: "All of the Above", 
        assignedOnly: true,
        ranges: [[0x0, 0xD7FF], [0xE000, 0x10FFFF]]},
        
]

var SPACE_RANGES = [
    [0x20, 0x20], [0xA0, 0xA0], [0x1680, 0x1680], [0x2000, 0x200A], [0x202F, 0x202F], [0x205F, 0x205F], [0x3000, 0x3000]]; 

var layerList = document.getElementById("layerList");
var layerInfo = document.getElementById("layerInfo"); 
var noSpaces = document.getElementById("noSpaces"); 
var output = document.getElementById("password"); 
var generateBtn = document.getElementById("btn"); 
var copyBtn = document.getElementById("copyBtn"); 
var statusLine = document.getElementById("status");
var copyTimer = null; 
var CurrentPassword = ""; 
var layerBoxes = []; 
var pool = { ranges: [], total: 0}; 
var assigned = /^[^\p{Cn}\p{Co}\p{Cs}]$/u; //tells you if something can be used or not? 
// Cn is unassigned 
// Co is private use 
// Cs is surrogates 
//[] by default means only one character 

var ALL_INDEX = LAYERS.length - 1; 


function sumRanges(ranges) {
    var total = 0; 
    ranges.forEach(function (r){
        total += r[1] - r[0] + 1; 
    })
    return total; 
}

function subtractRanges(ranges, removals) {
    var out = []; 
    ranges.forEach(function (r){
        var pieces = [[r[0], r[1]]]; 
        removals.forEach(function (x) {
            var next = []; 
            pieces.forEach(function (p){
                if (x[1] < p[0] || x[0] > p[1]) { next.push(p); return;}
                if (x[0] > p[0]) next.push([p[0], x[0]-1]); 
                if (x[1] < p[1]) next.push([x[1] + 1, p[1]]); 
            }); 
            pieces = next; 
        }); 
        out = out.concat(pieces); 
    }); 
    return out; 
}

function keepAssigned(ranges) {
    var out = []; 
    ranges.forEach(function (r) {
        var start = null; 
        for (var cp = r[0]; cp <= r[1]; cp++){
            if (assigned.test(String.fromCodePoint(cp))) {
                if (start === null) start = cp;
            } else if (start !== null) {
                out.push([start, cp - 1]); 
                start = null; 
            }
        }
        if (start !== null) out.push ([start, r[1]])
    }); 
    return out; 
}

LAYERS.forEach(function (layer) {
    layer.effective = layer.assignedOnly ? keepAssigned(layer.ranges) : layer.ranges; 
    layer.total = sumRanges(layer.effective);
});

function mergeRanges(ranges) {
    var sorted = ranges.map(function (r) { return [r[0], r[1]]; }).sort(function (a, b) { return a[0] - b[0]; }); //makes a copy of each range pair
    var merged = [];
    sorted.forEach(function (r) {
        var last = merged[merged.length -1];
        if (last && r[0] <= last[1] + 1){ //Check if they overlap 
            last[1] = Math.max(last[1], r[1]); //merge
        } else {
            merged.push(r); //keep seperate
        }
    });
    return merged; 
}


LAYERS.forEach(function (layer, i) {
    var label = document.createElement("label"); 
    label.className = "layerItem"; 

    var box = document.createElement("input"); 
    box.type = "checkbox"; 
    box.value = i; 
    if (i === 0) box.checked = true; 

    var name = document.createElement("span"); 
    name.textContent = i + " \u00B7 " + layer.name; 

    var count = document.createElement("small"); 
    count.textContent = layer.total.toLocaleString(); 

    label.appendChild(box); 
    label.appendChild(name); 
    label.appendChild(count); 
    layerList.appendChild(label); 
    layerBoxes.push(box); 
}); 

function hex(n) {
    return "U+" + n.toString(16).toUpperCase().padStart(4, "0");
}

function getSelectedLength() {
    return parseInt(document.querySelector('input[name="length"]:checked').value, 10)
}

function autoResize() {
    output.style.height = "auto"; 
    var borders = output.offsetHeight - output.clientHeight; 
    output.style.height = (output.scrollHeight + borders) + "px";
}

function getPassword() {
    if (pool.total === 0) return; 

    var passwordLength = getSelectedLength();
    var parts = [];

    for (var i=0; i < passwordLength; i++) {
        parts.push(String.fromCodePoint(getRandomCodepoint()));
    }

    CurrentPassword = parts.join(""); 
    output.value = CurrentPassword; 
    autoResize();

    var bytes = new TextEncoder().encode(CurrentPassword).length; 
    var entropy = Math.round(passwordLength * Math.log2(pool.total)); 
    statusLine.textContent = passwordLength + " characters \u00B7 " + bytes.toLocaleString() + " bytes in UTF-8 \u00B7 about " + entropy.toLocaleString() + " bits of entropy";


    copyBtn.disabled = false; 
    resetCopyButton();

}

function resetCopyButton() {
    clearTimeout(copyTimer);
    copyBtn.textContent = "Copy"; 
    copyBtn.classList.remove("copied");
}

function showCopied() {
    copyBtn.textContent = "Copied"; 
    copyBtn.classList.add("copied");
    clearTimeout(copyTimer);
    copyTimer = setTimeout(resetCopyButton, 2000);
}

function copyPassword() {
    if (!CurrentPassword) return; 

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(CurrentPassword).then(showCopied);

    } else {
        output.select(); 
        document.execCommand("copy");
        output.setSelectionRange(0,0);
        showCopied();
    }
}

function getRandomCodepoint() {
    var n = getRandomIndex(pool.total); 
    for (var i = 0; i < pool.ranges.length; i++) {
        var size = pool.ranges[i][1] - pool.ranges[i][0] + 1; 
        if (n < size) {
            return pool.ranges[i][0] + n; 
        }
        n -= size; 
    }
}

function getRandomIndex(max) {
    var limit = Math.floor(4294967296/max)*max; 
    var array = new Uint32Array(1)
    do {
        crypto.getRandomValues(array);
    } while (array[0]>=limit);
    return array[0] % max;
}


function updatePool() {
    var allChecked = layerBoxes[ALL_INDEX].checked; 

    layerBoxes.forEach(function (box, i){
        box.disabled = allChecked && i !== ALL_INDEX; 
    }); 

    var chosen = [];
    var notes = []; 
    layerBoxes.forEach(function (box, i) {
        var active = allChecked ? i === ALL_INDEX : box.checked; 
        if (active) {
            chosen.push(i); 
            if (LAYERS[i].note) notes.push(LAYERS[i].note);
        }
    });

    var ranges = []; 
    chosen.forEach(function (i) {
        ranges = ranges.concat(LAYERS[i].effective); 
    }); 

    pool.ranges = mergeRanges(ranges); 
    if (noSpaces && noSpaces.checked) {
        pool.ranges = subtractRanges(pool.ranges, SPACE_RANGES); 
        notes.push("Spaces removed."); 
    }
    pool.total = sumRanges(pool.ranges);

    generateBtn.disabled = pool.total === 0; 

    pool.layerCount = chosen.length; 
    pool.notes = notes; 
    pool.rangeText = pool.ranges.map(function (r){
        return r[0] === r[1] ? hex(r[0]) : hex(r[0]) + "\u2013" + hex(r[1]); }).join(", "); 
    refresh();
}

function superscript(n) {
    var map = {"-": "\u207B", "0": "\u2070", "1": "\u00b9", "2": "\u00B2", "3": "\u00B3", "4": "\u2074", "5": "\u2075", "6": "\u2076", "7": "\u2077", "8": "\u2078", "9": "\u2079"}
    return String(n).split("").map(function (c) {return map[c]; }).join("")
}

//mant is short for mantissa, the leading numerical part of a number in scientific notation 
function formatBig(log10v) {
    if (log10v < 6) {
        return formatNumber(Math.pow(10, log10v)); 
    }
    var exp = Math.floor(log10v); 
    var mant = Math.pow(10, log10v - exp); 
    if (mant.toFixed(2) === "10.00") {mant=1; exp+=1; }
    return mant.toFixed(2) + " \u00D7 10" + superscript(exp)
}

function formatNumber(v) {
    return v < 10 ? parseFloat(v.toFixed(1)).toString() : Math.round(v).toLocaleString();
}

function withUnit(v, unit) {
    var s = formatNumber(v); 
    return s + " " + unit + (s==="1" ? "": "s"); 
}

var speedInput = document.getElementById("speed"); 
var tiersRow = document.getElementById("tiers"); 
var speedLabel = document.getElementById("speedLabel"); 
var bruteTime = document.getElementById("bruteTime"); 
var bruteCompare = document.getElementById("bruteCompare"); 
var bruteVerdict = document.getElementById("bruteVerdict"); 
var bruteScale = document.getElementById("bruteScale"); 

var attackers = [
    {name: "Slow", min: 2, max: 4}, //100 to 100 thousand per second}
    {name: "Casual", min: 4, max: 7}, // 10 thousand to 10 million
    {name: "Local Standard", min: 7, max: 9}, //10 million to one billion
    {name: "GPU Powerhouse", min: 9, max: 12}, //1 billion to 1 trillion
]

var YEAR = 31556952; //Seconds in a year on average because this thing calculates beyond 4 years, 365.2425 days
var LOG_YEAR = Math.log10(YEAR); 
var UNIVERSE_YEARS = 1.3787e10; //Age of the universe as specific as possible while being widely accepted
var LOG_UNIVERSE = Math.log10(UNIVERSE_YEARS * YEAR); 

var MILESTONES = [
    {sec: 1, label: "one second"}, 
    {sec: 60, label: "a minute"}, //Ignoring leap seconds and elastic seconds btw
    {sec: 3600, label: "an hour"}, //Ignoring leap seconds, elastic seconds and leap hours btw
    {sec: 86400, label: "a day"}, //Ignoring leap seconds, elastic seconds and leap hours btw
    {sec: YEAR/12, label: "a month"}, //on average
    {sec: YEAR, label: "a year"}, //on average
    {sec: 80 * YEAR, label: "an average human lifetime"}, //roughly
    {sec: 100 * YEAR, label: "a century"},
    {sec: 5000 * YEAR, label: "all of recorded history"}, //roughly 
    {sec: 3e5 * YEAR, label: "the age of our species, homo sapien"}, //Again. Roughly 
    {sec: 6.604e7 * YEAR, label: "the time since the dinosaurs died out"}, //roughly. Again
    {sec: UNIVERSE_YEARS * YEAR, label: "the age of the universe", universe: true},
    {sec: 1e14 * YEAR, label: "the time until the end of star formation, red dwarfs, and normal starlight"}, 
    {sec: 1e100 * YEAR, label: "the time until last evaporation of supermassive black holes"},
    //We don't know when the universe will end so this is blank
];

MILESTONES.forEach(function (m) {m.log = Math.log10(m.sec); }); 
attackers.forEach(function (a) {
    var span = document.createElement("span"); 
    span.textContent = a.name; 
    span.style.flex = String(a.max - a.min); 
    tiersRow.appendChild(span);
});

function getTierIndex(x) {
    for (var i = 0; i < attackers.length; i++) {
        if (x<attackers[i].max) return i; 
    }
    return attackers.length - 1; 
}

// Naming of big numbers 
// Using short scale, conway-Wechsler system (from and credits to https://kyodaisuu.github.io/illion/)
// 10^(3n+3) is named after n, we start with 3 for million for illions
// names are built from parts as it does follow a system 

var small_names = ["", "million", "billion", "trillion", "quadrillion", "quintillion", "sextillion", "septillion", "octillion", "nonillion"]; 
var unit_prefixes = ["", "un", "duo", "tre", "quattuor", "quin", "se", "septe", "octo", "nove"]; 

//M, N, S, and X are added to prefixes and are checked if they do
var tens = [["", ""], ["deci", "N"], ["viginti", "MS"], ["triginta", "NS"], ["quadraginta", "NS"], ["quinquaginta", "NS"], ["sexaginta", "N"], ["septuaginta", "N"], ["octoginta", "MX"], ["nonaginta", ""]]; 
var hundreds = [["", ""], ["centi", "NX"], ["ducenti", "N"], ["trecenti", "NS"], ["quadringenti", "NS"], ["quingenti", "NS"], ["sescenti", "N"], ["septingenti", "N"], ["octingenti", "MX"], ["nongenti", ""]]; 

function small_illions(n) {
    if (n<10) return small_names[n]; 

    var u = n % 10; 
    var t = Math.floor(n/10) % 10; 
    var h = Math.floor(n/100); 

    var marks = (t>0 ? tens[t] : hundreds[h])[1]; //part following prefix
    var unit = unit_prefixes[u]; 
    if (u === 3 && /[SX]/.test(marks)) unit += "s"; // tre -> tres
    if (u === 6) unit += marks.indexOf("S") >= 0 ? "s" : marks.indexOf("X") >= 0 ? "x" : ""; // se -> ses or sex
    if (u === 7 || u === 9) unit += marks.indexOf("M") >= 0 ? "m" : marks.indexOf("N") >= 0 ? "n" : ""; 

    var word = unit + tens[t][0] + hundreds[h][0]; 
    return word.slice(0, -1) + "illion";  
}

function illion_Name(n) {
    if (n<1000) return small_illions(n); 
    var groups = []; 
    while (n>0) { 
        groups.unshift(n%1000); 
        n = Math.floor(n/1000); 
    }
    var name = ""; 
    groups.forEach(function (g, i) {
        var last = i === groups.length - 1; 
        if (last) name += g === 0 ? "nillion" : small_illions(g); 
        else name += g === 0 ? "nilli" : small_illions(g).replace(/on$/, ""); 

    }); 
    return name; 
}

function numberName(log10v, sig) {
    var e = Math.floor(log10v); 
    var base, name; 
    if (e < 3) return null; 
    if (e === 100 || e === 101) {
        base = 100; 
        name = "googol";
    } else if (e < 6) {
        base = 3; 
        name = "thousand" 
    } else {
        var n = Math.floor(e/3) - 1; 
        base = 3 * n + 3; 
        name = illion_Name(n); 
    }
    var coefficient = Math.pow(10, log10v - base); 
    return parseFloat(coefficient.toPrecision(sig || 3)) + " " + name; 
}

function formatRate(x) {
    return numberName(x, 2) || String(parseFloat(Math.pow(10, x).toPrecision(2))); 
}

function formatDuration(logSec) {
    if (logSec<0) return "less than a second"; 
    if (logSec < LOG_YEAR) {
        var sec = Math.pow(10, logSec); 
        if (sec < 60) return withUnit(sec, "second"); 
        if (sec < 3600) return withUnit(sec / 60, "minute"); 
        if (sec < 86400) return withUnit (sec / 3600, "hour"); 
        return withUnit(sec/86400, "day"); 
    }
    var logYears = logSec - LOG_YEAR; 
    if (logYears < 6) return withUnit (Math.pow(10, logYears), "year"); 
    var text = formatBig(logYears) + " years"; 
    var name = numberName(logYears); 
    return name ? text + " (" + name + " years)" : text; 

}

function compareText(logSec) {
    var best = null; 
    MILESTONES.forEach(function (m) {if (m.log <= logSec) best=m;}); 
    if (!best) return "Effectively instant."

    var diff = logSec - best.log; 
    var text = diff < Math.log10(1.5) ? "That's about " + best.label + "." : "That's about " + formatBig(diff) + " times " + best.label + "."; 
    if (logSec > LOG_UNIVERSE && !best.universe) {
        text += " That's about " + formatBig(logSec - LOG_UNIVERSE) + " times the current age of the universe."; 
    }
    return text; 
}

var ICONIC = [
    {log: 10.93, label: "the number of neurons in a human brain (~86 billion)"},
    {log: 13.5, label: "approximate number of cells in the human body (~25-37 trillion)"}, 
    {log: 17.64, label: "approximate age of the universe in seconds (~4.36 * 10^17 s)"},
    {log: 19.63601, label: "Order of magnitude of the Rubik's Cube permutation"},
    {log: 23.3, label: "approximate number of stars in the observable universe (~2 * 10^23)"},
    {log: 23.77975, label: "Avogadro's constant (particles per mole)"}, 
    {log: 27.85, label: "the number of atoms in a human body (~2 * 10^37)"}, 
    {log: 53.17, label: "approximate mass of ordinary matter in the observable universe in kg"},
    {log: 60.91, label: "the number of Planck times since the Big Bang"}, 
    {log: 67.90665, label: "the number of ways to shuffle a deck of 52 cards"}, 
    {log: 80, label: "the number of atoms in the observable universe"}, 
    {log: 100, label: "a googol"}, 
    {log: 120, label: "the Shannon number, the possible typical games of chess"}, // 40-move games. 
    {log: 170.31841, label: "the number of legal positions in Go"}, 
    {log: 184.93, label: "the number of Planck volumes in the observable universe"}, 
    {log: 500, label: "the string theory landscape, the possible universes"}, 
    {log: 616.50943, label: "the number of possible RSA-2048 encryption keys (2^2048)"}, 
    {log: 1280.28057, label: "the 19th Mersenne prime (2^4253-1), first Mersenne prime with over a thousand digits"}, 
    {log: 1976.88708, label: "the ways to arrange 800 items (800!)"}, 
    {log: 2567.60464, label: "the ways to arrange 1000 items (1000!)"}, 
    {log: 4473.40803, label: "the number of possible single pages in Borges Library of Babel"}, 
    {log: 6001.63502, label: "the 24th Mersenne prime (2^19937 - 1), the period of the Mersenne Twister RNG"}, 
    {log: 7936.28297, label: "the possible amino acid sequences for a 6,100-residue protein"}, // 20^6100 
    {log: 10000, label: "a myriad-power googol (10^10000)"},
]

function scaleText(logCombos) {
    var best = null; 
    ICONIC.forEach(function (c) { if (c.log <= logCombos) best = c;}); 
    if (!best) return ""; 
    var diff = logCombos - best.log; 
    return diff < Math.log10(1.5)
        ? "Possible passwords: about " + best.label + "." : "Possible passwords: about " + formatBig(diff) + " times " + best.label + "."; 
}

function getVerdict(logSec) {
    if (logSec < Math.log10(86400)) return ["Weak: this attacker would break it within a day.", "bad"]; 
    if (logSec < Math.log10(100 * YEAR)) return ["Risky: within reach of a patient attacker.", "warn"]; 
    if (logSec < LOG_UNIVERSE) return ["Strong: far beyond a human lifetime.", "good"]; 
    if (logSec < Math.log10(1e14 * YEAR)) return ["Longer than the universe has existed so far.", "good"]; 
    if (logSec < Math.log10(1e100 * YEAR)) return ["The stars and normal starlight would end.", "good"]; 
    return ["Long after the last black hole has evaporated.", "good"];
}



function updateBrute() {
    var x = parseFloat(speedInput.value); 
    var tier = getTierIndex(x); 
    for (var i = 0; i < tiersRow.children.length; i++) {
        tiersRow.children[i].classList.toggle("active", i === tier); 
    }
    speedLabel.textContent = attackers[tier].name + " \u00B7 " + formatRate(x) + " guesses per second"; 

    if (pool.total === 0) {
        bruteTime.textContent = "\u2014"; 
        bruteCompare.textContent = ""; 
        bruteVerdict.textContent = ""; 
        return; 
    }

    var logSec = getSelectedLength() * Math.log10(pool.total) - Math.log10(2) - x; 
    var verdict = getVerdict(logSec); 

    bruteTime.textContent = formatDuration(logSec); 
    bruteCompare.textContent = compareText(logSec); 
    if (bruteScale) bruteScale.textContent = scaleText(getSelectedLength() * Math.log10(pool.total)); 
    bruteVerdict.textContent = verdict[0]; 
    bruteVerdict.className = "bruteVerdict " + verdict[1];
}
function updateInfo() {
    if (pool.total === 0) {
        layerInfo.textContent = "Select at least one layer.";
        return; 
    }
    var length = getSelectedLength(); 
    var bits = Math.log2(pool.total).toFixed(2); 
    var logCombos = length * Math.log10(pool.total); 

    layerInfo.textContent = pool.layerCount + (pool.layerCount === 1? " layer" : " layers") + 
        " \u00B7 " + pool.total.toLocaleString() + " possible characters (" + bits + " bits each)" + 
        " \u00B7 " + length + " characters = " + formatBig(logCombos) + " combinations" + 
        " \u00B7 " + pool.rangeText + (pool.notes.length ? " \u00B7 " + pool.notes.join(" ") : "");

}
function refresh() {
    updateInfo(); 
    updateBrute();
}

layerList.addEventListener("change", updatePool)
if (noSpaces) noSpaces.addEventListener("change", updatePool)
document.querySelector(".options").addEventListener("change", refresh); 
speedInput.addEventListener("input", updateBrute); 
generateBtn.addEventListener("click", getPassword); 
copyBtn.addEventListener("click", copyPassword);
window.addEventListener("resize", autoResize);

updatePool(); 

