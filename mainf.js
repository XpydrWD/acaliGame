// JavaScript Document
// Codigo "limpio"
var canvas = document.getElementById("mainGame");
var ctx = canvas.getContext("2d");  //ctx.fillRect(0, 0, canvas.width, canvas.height);

var boardF = new BoardF();
var swimmingBoyF = new SwimmingBoyF();
var shark = new Shark();
var crock = new Crock();
var beachBall = new Beachball();
var rubberDock = new Rubberdoc();
var acaliLogo = new AcaliLogo();

var shoot = new Shoot(swimmingBoyF.x,swimmingBoyF.y);
var evils =[shark, crock, beachBall, rubberDock];
var bullets = [];

var score = 0;
var paused = false;

//NUEVO: sistema de nivel/dificultad
//cada 5 puntos subes de nivel, y speedMultiplier hace que los enemigos
//se muevan más rápido. Lo topamos en 2.5x para que siga siendo jugable.
var level = 1;
var speedMultiplier = 1;

//NUEVO: efectos de sonido (reutilizamos los mp3 que ya traía el proyecto)
var sfxHit = new Audio("assets/2ProOne.mp3");   //al golpear/recolectar algo
var sfxGameOver = new Audio("assets/1Intro.mp3"); //al perder

function playSfx(audio) {
	audio.currentTime = 0;
	audio.play();
}

function updateLevel() {
	level = Math.floor(boardF.score / 5) + 1;
	if(level < 1) level = 1; //por si el score se pone negativo
	speedMultiplier = Math.min(1 + (level - 1) * 0.12, 2.5);
}

//classes
function BoardF() {
	this.x = 0;
	this.y = 0;
	this.width = canvas.width;
	this.height = canvas.height;
	this.img = new Image();
	this.img.src = "assets/piscinalateral.png";
	this.score = 0;
	this.music = new Audio();
	this.music.src = "assets/3ShowGame.mp3";
	this.music.loop = true; //FIX: antes sonaba una sola vez y se quedaba en silencio
	this.music.volume = 0.5; //para que no tape los efectos de sonido
	
	//llama al metodo draw cuando la imagen ya cargó
	this.img.onload = function() {
		this.draw();
	}.bind(this);
	
	this.move = function() {
		this.x--;
		if(this.x < -canvas.width) {
			this.x = 0;
		}
	};
	
	//metodo principal
	this.draw = function() {
		this.move();
		ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
		ctx.drawImage(this.img, this.x + canvas.width, this.y, this.width, this.height);
	};
}//end of boardFf


//SwimmingBoyF
function SwimmingBoyF() {
	this.x = 50;
	this.y = Math.floor(Math.random() * 380)+120;
	this.width = 150;
	this.height = 70;
	this.lives = 3;
	this.img = new Image();
	this.img.src = "assets/NADADORAZUL.png";


	this.img.onload = function() {
		this.draw();
	}.bind(this);

	this.draw = function() {
		this.y += 1;
		ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
		//esto es una validacion
		//FIX: antes esto restaba una vida en CADA frame mientras el nadador
		//estuviera fuera de pantalla (60 veces por segundo = perdías las 3
		//vidas en menos de un segundo). Ahora resta 1 vida y lo regresa a
		//una posición segura dentro del canvas.
		if(this.y < 0 || this.y > canvas.height - this.height) {
			this.lives--;
			this.y = canvas.height / 2;
			if(!swimmingBoyF.lives) {
				gameOver();
			}
		}
	};
	this.move =function() {
		this.y -= 30;
	};
	this.isTouching = function(evil){
		return(this.x < evil.x + evil.width) && (this.x + this.width > evil.x) && (this.y < evil.y + evil.height) && (this.y + this.height > evil.y);
	};

}



function Shoot(x,y){
  this.x = x; 
  this.y = y;
  this.width = 20;
  this.height = 20;
  this.move = false;
  this.img = new Image();
  this.img.src = "assets/burbuja.png";
    this.img.onload = function(){
      this.draw();
    }.bind(this);
  
    this.draw = function(){
      if(this.move) this.x += 5;
      //FIX: antes se dibujaba en (this.x + 75, this.y + 5) pero isTouching()
      //usaba (this.x, this.y) para detectar el choque. O sea, la burbuja que
      //VEÍAS estaba 75px a la derecha de donde realmente se detectaba el
      //golpe, así que casi nunca conectaba con el enemigo. Ahora se dibuja
      //exactamente donde se detecta el choque.
      ctx.drawImage(this.img,this.x,this.y,this.width,this.height);
    };
    this.moveUp = function(){
       this.y -= 20; 
    };
    this.moveDown = function(){
      this.y += 20;
    };
    this.moveLeft = function(){
      this.x -= 10;
    };
    this.moveRight = function(){
      this.x += 10;
    };
  this.isTouching = function(evil){
    return(this.x < evil.x + evil.width) && (this.x + this.width > evil.x) && (this.y < evil.y + evil.height) && (this.y + this.height > evil.y);
  };
}

function createShoots(){
  bullets.push(new Shoot(swimmingBoyF.x + 50,swimmingBoyF.y+30));  
  }


//objects
function Shark() {
	this.name = "shark";
	this.x = canvas.width + 80; //+ widthRandom
	this.y = Math.floor(Math.random() * 330)+120;
	this.width = 70;
	this.height = 59;
	this.num = 1;
	this.img = new Image();
		this.img.src = "assets/tiburo.png";
		this.img.onload = function() {
			this.draw();
		}.bind(this);
	this.move = function() {
		this.x -= 3.5 * speedMultiplier; //NUEVO: más rápido según el nivel
	};
	this.draw = function() {
		this.move();
		ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
		//pinta los numeros
		if(this.x < 0) {
			var randomX = Math.floor(Math.random() * 800);
			var randomY = Math.floor(Math.random() * 330)+120;
			this.x = canvas.width + randomX;
			this.y = randomY;
		}
	this.redraw = function(){
		var randomX = Math.floor(Math.random() * 800);
		var randomY = Math.floor(Math.random() * 330)+120;
		this.x = canvas.width + randomX;
		this.y = randomY;
	};
	};
}

function Crock() {
	this.name = "crock";
	this.x = canvas.width; //+ widthRandom
	this.y = Math.floor(Math.random() * 330)+120;
	this.width = 75;
	this.height = 55;
	this.num = 1;
	this.img = new Image();
		this.img.src = "assets/cocodril.png";
		this.img.onload = function() {
			this.draw();
		}.bind(this);
	this.move = function() {
		this.x -= 3 * speedMultiplier; //NUEVO: más rápido según el nivel
	};
	this.draw = function() {
		this.move();
		ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
		//pinta los numeros
		if(this.x < 0) {
			var randomX = Math.floor(Math.random() * 800);
			var randomY = Math.floor(Math.random() * 330)+120;
			this.x = canvas.width + randomX;
			this.y = randomY;
		}
	this.redraw = function(){
		var randomX = Math.floor(Math.random() * 800);
		var randomY = Math.floor(Math.random() * 330)+120;
		this.x = canvas.width + randomX;
		this.y = randomY;
	};
	};
}

function Beachball() {
	this.name = "beachball";
	this.x = canvas.width + 40; //+ widthRandom
	this.y = Math.floor(Math.random() * 330)+120;
	this.width = 59;
	this.height = 59;
	this.num = 1;
	this.img = new Image();
		this.img.src = "assets/pelot.png";
		this.img.onload = function() {
			this.draw();
		}.bind(this);
	this.move = function() {
		this.x -= 2 * speedMultiplier; //NUEVO: más rápido según el nivel
	};
	this.draw = function() {
		this.move();
		ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
		//pinta los numeros
		if(this.x < 0) {
			var randomX = Math.floor(Math.random() * 800);
			var randomY = Math.floor(Math.random() * 330)+120;
			this.x = canvas.width + randomX;
			this.y = randomY;
		}
	this.redraw = function(){
		var randomX = Math.floor(Math.random() * 800);
		var randomY = Math.floor(Math.random() * 330)+120;
		this.x = canvas.width + randomX;
		this.y = randomY;
	};
	};
}

function Rubberdoc() {
	this.name = "rubberduck"
	this.x = canvas.width + Math.floor(Math.random() * 120); //+ widthRandom
	this.y = Math.floor(Math.random() * 330)+120;
	this.width = 59;
	this.height = 59;
	this.num = 0;
	this.img = new Image();
		this.img.src = "assets/patohul.png";
		this.img.onload = function() {
			this.draw();
		}.bind(this);
	this.move = function() {
		this.x -= 2.5 * speedMultiplier; //NUEVO: más rápido según el nivel
	};
	this.draw = function() {
		this.move();
		ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
		//pinta los numeros
		if(this.x < 0) {
			var randomX = Math.floor(Math.random() * 800);
			var randomY = Math.floor(Math.random() * 330)+120;
			this.x = canvas.width + randomX;
			this.y = randomY;
		}
	this.redraw = function(){
		var randomX = Math.floor(Math.random() * 800);
		var randomY = Math.floor(Math.random() * 330)+120;
		this.x = canvas.width + randomX;
		this.y = randomY;
	};
	};
}

function AcaliLogo() {
	this.name = "AcaliLogo"
	this.x = canvas.width + Math.floor(Math.random() * 120); //+ widthRandom
	this.y = 5;
	this.width = 230;
	this.height = 80;
	this.num = 0;
	this.img = new Image();
		this.img.src = "assets/logolistoVector.png";
		this.img.onload = function() {
			this.draw();
		}.bind(this);
	this.move = function() {
		this.x -= 1.5;
	};
	this.draw = function() {
		this.move();
		ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
		//pinta los numeros
		if(this.x < 0) {
			var randomX = Math.floor(Math.random() * 800);
			var randomY = 5;
			this.x = canvas.width + randomX;
			this.y = randomY;
		}
	this.redraw = function(){
		var randomX = Math.floor(Math.random() * 800);
		var randomY = 5;
		this.x = canvas.width + randomX;
		this.y = randomY;
	};
	};
}


//declaraciones
var intervaloF;
var framesF = 0; //cuantas veces se ejecuta

//auxiliar functions
function gameOver() {
	stop();
	sfxHit.pause();
	playSfx(sfxGameOver);

	//FIX: antes el texto de "Game Over" se dibujaba encima del frame
	//anterior sin limpiar el canvas, por eso se veía el "1" de la vida
	//anterior encimado con el "0" nuevo. Ahora limpiamos todo primero.
	ctx.clearRect(0, 0, canvas.width, canvas.height);

	//NUEVO: pantalla de Game Over con fondo oscuro semi-transparente
	ctx.fillStyle = "rgba(0, 20, 40, 0.9)";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	ctx.textAlign = "center";

	ctx.font = "bold 80px Arial";
	ctx.fillStyle = "#ff5555";
	ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 60);

	ctx.font = "30px Arial";
	ctx.fillStyle = "white";
	ctx.fillText("Puntaje final: " + boardF.score, canvas.width / 2, canvas.height / 2);
	ctx.fillText("Nivel alcanzado: " + level, canvas.width / 2, canvas.height / 2 + 40);

	ctx.font = "24px Arial";
	ctx.fillStyle = "#8fd3ff";
	ctx.fillText("Presiona R para reiniciar", canvas.width / 2, canvas.height / 2 + 90);

	//IMPORTANTE: regresamos textAlign a "left", porque si no, todo el
	//texto del siguiente juego (score, vidas, nivel) saldría mal alineado
	ctx.textAlign = "left";
}

function drawScore() {
	ctx.font = "30px Arial";
	ctx.fillStyle = "blue";
	ctx.fillText("Score: "+boardF.score, 8, 40);
}

function drawLevel() {
	ctx.font = "20px Arial";
	ctx.fillStyle = "#006699";
	ctx.fillText("Nivel: "+level, 8, 65);
}

function drawLives() {
	ctx.font = "30px Arial";
	ctx.fillStyle = "blue";
	ctx.fillText("Lives: "+swimmingBoyF.lives, 190, 40);	
}

//main function
//el encargado de que todos se mueva es la funcion update alimentado por un intervalo
function updateF() {
	framesF++;
	//console.log("Update F");
	updateLevel(); //NUEVO: recalcula nivel/velocidad según el score actual
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	boardF.draw();
	drawScore();
	drawLevel();
	drawLives();
	swimmingBoyF.draw();
	//console.log(swimmingBoyF.lives);
	acaliLogo.draw();
	shark.draw();
	crock.draw();
	beachBall.draw();
	rubberDock.draw();
	//FIX: esta colisión (nadador contra tiburones/cocodrilos/pelota/pato)
	//antes estaba metida DENTRO de bullets.forEach(), o sea que solo se
	//revisaba cuando había al menos una burbuja en pantalla. Si nunca
	//disparabas, nunca se detectaba ningún choque. Ahora corre en cada
	//frame, sin importar si hay balas o no.
	evils.forEach((evil) => {
		if(swimmingBoyF.isTouching(evil)){
			if(evil.name === "shark" || evil.name === "crock"){
				//malo toca al nadador: pierde 1 vida y el enemigo se reacomoda
				swimmingBoyF.lives--;
				console.log(swimmingBoyF.lives);
				playSfx(sfxHit); //NUEVO: sonido al recibir el golpe
				evil.redraw();
				if(!swimmingBoyF.lives) {
					gameOver();
				}
			}else if(evil.name === "beachball" || evil.name === "rubberduck"){
				//bueno toca al nadador: suma punto y desaparece (se reacomoda)
				boardF.score++;
				playSfx(sfxHit); //NUEVO: sonido al recolectar
				evil.redraw();
			}
		}
	});

	bullets.forEach((bullet) => {
    bullet.draw();

    evils.forEach((evil, indexP) => {
      if(bullet.isTouching(evil)){
        //FIX: antes se hacía bullets.splice() aquí mismo, dentro del
        //forEach que recorre "bullets". Modificar un arreglo mientras lo
        //estás recorriendo hace que a veces se salte elementos (bug
        //clásico de JS). Ahora solo marcamos la burbuja como "hit" y la
        //quitamos DESPUÉS del forEach, con bullets.filter() más abajo.
        bullet.hit = true;
        console.log(evil.name);
		playSfx(sfxHit); //NUEVO: sonido al impactar con la burbuja
		evils[indexP].num--;
        if (evils[indexP].num<=0){
          evils[indexP].redraw();
		if(evil.name === "shark" || evil.name === "crock"){
			boardF.score+=1;
		}else if(evil.name === "beachball" || evil.name === "rubberduck"){
			boardF.score-=2;
		} 
		
		}
      }
    });
    bullet.move = true;
  });
  //FIX: aquí quitamos del arreglo todas las burbujas marcadas como "hit"
  //(las que ya le pegaron a algo), ya FUERA del forEach, para no romper
  //la iteración mientras ocurre.
  bullets = bullets.filter(bullet => !bullet.hit);
//requestAnimationFrame(updateF)
}


//FIX: antes, al perder (Game Over) y presionar "R" para reiniciar, el
//juego seguía funcionando con 0 vidas y el score viejo, así que se
//acababa inmediatamente en el siguiente frame. Esta función regresa
//todo a su estado inicial antes de arrancar.
function resetGame() {
	swimmingBoyF.lives = 3;
	swimmingBoyF.y = 120;
	boardF.score = 0;
	level = 1; //NUEVO: reiniciar nivel
	speedMultiplier = 1; //NUEVO: reiniciar velocidad
	bullets = [];
	evils.forEach(function(evil){ evil.redraw(); });
}

function startF() {
	if(intervaloF > 0) return
	//se pueden poner extras que se tengan que reiniciar al principio
	resetGame();
	intervaloF = setInterval(function(){
		updateF();
	}, 1000/60);
	framesF = 0;
	boardF.music.play();
	
}

function stop() {
	clearInterval(intervaloF);
	intervaloF = 0;
	boardF.music.pause();
}

function randomColor() {
	var letters = "0123456789ABCDEF";
	var color = "#";
	
	for(var i = 0; i<6; i++) {
		color += letters[Math.floor(Math.random()*16)];
	}
	return color;
}

//listeners (escuchadores/ observadores)
document.getElementById("pauseButton").addEventListener("click", function(){
	//console.log(paused)
	if(paused === true) {
		intervaloF = setInterval(function(){
			updateF();
		}, 1000/60);
		paused = false;
	}else{
		stop();
		paused = true;
	}
});

document.getElementById("startButton").addEventListener("click", function(){
		startF();												
});

addEventListener("keydown", function(e) {
	e.preventDefault();
	if(e.keyCode === 32) {
		swimmingBoyF.move();
	}
	if(e.keyCode === 82) { // presionas r
		startF();
	}
	if(e.keyCode === 13){
	e.preventDefault();
    createShoots();
   }
	if(e.keyCode === 80){
	if(paused === true) {
		intervaloF = setInterval(function(){
			updateF();
		}, 1000/60);
		paused = false;
	}else{
		stop();
		paused = true;
	}
   }

});