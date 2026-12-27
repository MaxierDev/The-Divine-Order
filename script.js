// Navigation Bar
const nav = document.querySelector(".elements"); 
const button = document.querySelector(".rows"); 
const lines = document.querySelectorAll(".span"); 

function toggler() {
    nav.classList.toggle("sidebar"); 
    lines[0].classList.toggle("line-0"); 
    lines[1].classList.toggle("line-1"); 
    lines[2].classList.toggle("line-2"); 
}

button.addEventListener("click", toggler); 




//Secret Code

const text=document.querySelector('.text')
const secretDiv = document.querySelector('.secret-div')
// Returns elements associated with CSS class

const keys = []
const secretCode = ['t', 'h', 'e', 'd', 'i', 'v', 'i', 'n', 'e', 'o', 'r', 'd', 'e', 'r', 'enter']

const canvas = document.getElementById('secret')
const confettiSettings = { target:'secret', size: 1.4, max: 150}
const confetti = new ConfettiGenerator(confettiSettings)

function keysDetector(e) {
    if (e.key.length>1 && e.key !=='Enter') return

    keys.push(e.key.toLowerCase())
    if (keys.length > secretCode.length) keys.shift()

    if (JSON.stringify(keys) === JSON.stringify(secretCode)) {
        window.removeEventListener('keyup', keysDetector)
        secretDiv.style.display = 'block'
        text.innerHTML = 'Identity Verified!'
        confetti.render()
        anime({
            targets: 'body', 
            rotate: '1turn', 
            backgroundColor: '#fcba03', 
            duration: 2000,
            complete: ()=> {
                document.body.style.transform = ''
            }
        })
}
    }


window.addEventListener('keyup', keysDetector)
