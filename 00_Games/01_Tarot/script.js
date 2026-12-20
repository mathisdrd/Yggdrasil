document.getElementById('tarot-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const choix = new FormData(event.currentTarget).get('tirage');
    document.getElementById('message').textContent = `Tirage de ${choix} carte${choix === '1' ? '' : 's'} sélectionné.`;
});
const canvas=document.getElementById('gameCanvas'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const menu = $('menu');
const game = $('game');
const hand = $('hand');

let gameRunning=false, playerName="Anonyme";
let tour=0, countCardsPlayer1=15, countCardsPlayer2=15, countCardsPlayer3=15, countCardsPlayer4=15, countCardsPlayer5=15;
let currentPlayer = 1;

async function fetchHand(joueur) {
  try {
    const res = await fetch(`getHand.php?joueur=${joueur}`);
    const data = await res.json();
    return data
  } catch(e) {
    $('lbList').textContent = 'Veuillez réessayer, main indisponible';
  }
}

// Système de jeu #################################################################################

$('btnJouer').addEventListener('click',()=>{
  //playerName=account?account.name:(pseudoInput.value.trim()||"Anonyme");
  menu.classList.add('hidden');
  game.classList.add('visible');
  displayGame();
  //gameMessage.innerText='';
  //initGame();
  //if(!gameRunning){
    //gameRunning=true;
    //requestAnimationFrame(gameLoop);
  //}
});

function initGame(){
}

async function displayGame(){
    hand.innerHTML = "";
    //playerHand = await fetchHand(currentPlayer);
    playerHand = [{"id": 12, "image_path": "Cards/HK.png"}, {"id": 35, "image_path": "Cards/T7.png"}, {"id": 48, "image_path": "Cards/C3.png"}]

    playerHand.forEach((card) => {
        const element = document.createElement('button');
        element.classList.add('card');

        const img = document.createElement('img');
        img.src = card.image_path;
        img.alt = `Carte ${card.id}`;
        
        element.appendChild(img);
        
        element.addEventListener('click', () => {
            element.classList.toggle('selected');
        });
        hand.appendChild(element);
    });
}

function playing(){

}

function endGame(){

}

function gameLoop(){
    if(!gameRunning){endGame; return;}
    ctx.fillStyle="#050510";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.save();
    requestAnimationFrame(gameLoop);
}