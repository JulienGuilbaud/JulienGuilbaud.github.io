const CONFETTI_COLORS = ['#26ccff', '#a25afd', '#ff5e7e', '#88ff5a', '#fcff42', '#ffa62d', '#ff36ff'];
const CANNONS = [
    { angle: 60, spread: 55, origin: { x: 0 } },
    { angle: 120, spread: 55, origin: { x: 1 } },
    { angle: 90, spread: 90, origin: { x: 0.5 } }
];

function lancerConfettis() {
    const end = Date.now() + 3000;

    (function frame() {
        for (const cannon of CANNONS) {
            confetti({ particleCount: 15, colors: CONFETTI_COLORS, ...cannon });
        }

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

document.getElementById('btn-confettis').addEventListener('click', lancerConfettis);
window.addEventListener('load', lancerConfettis);
