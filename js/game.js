const {init, GameLoop, Sprite, initKeys, keyPressed, collides, Text, onKey, loadImage} = kontra;
const {canvas, context} = init('gameCanvas');

initKeys();
//HUD
let vidaHUD = document.getElementById('Vida');
let monedasHUD = document.getElementById('Monedas');
let oleadaHUD = document.getElementById('Oleada');
let tiempoHUD = document.getElementById('Tiempo');
let dañoHUD = document.getElementById('Daño');
let cadenciaHUD = document.getElementById('Cadencia');
let velocidadHUD = document.getElementById('Velocidad');

let imgFondo;
let imgTienda;
let imgMainScreen;
let imgGameOver;

//Valores
let monedas;
let oleadaActual;
let cantidadRoks;
let cooldownDisparo;
let velocidadDisparo;
let cadenciaDisparo;
let dañoBala;
let cooldownDaño;


const invulnerabilidad = 90;
const rondasParaTienda = 3; //ASD
const anchoBala = 5;
const largoBala = 10;

//Cambios de estado
let periodoCompra = false;
let pausa = false
let gameOver = false;
let pantallaCarga = true;
let mostrarControles = false;

//Precios tienda
let precioCorazon = 20;
let precioVelocidad = 10;
let precioDaño = 10;
let precioCadencia = 5;

//Valores maximos
let vidaMaxima = 5;
let velocidadMaxima = 10;
let dañoMaximo = 40;
let cadenciaMaxima = 10;

//Textos
let textoPausaContinuar = crearTexto('Presione P para continuar', 40, canvas.height - 40, 30, 'white', 0);
let textoPausaMenu = crearTexto('Presione X para volver al menu principal', canvas.width - 100, canvas.height - 40, 30, 'white', 1);

//Game Over (cuarto inferior: de y = 675 a 900)
let textoGameOver = crearTexto('Presione N para iniciar un nuevo juego o X para volver al menu principal', canvas.width / 2, 790, 36, 'white', 0.5);

//Tienda
let textosTienda = [
    crearTexto('Corazon: ' + precioCorazon + ' monedas, R para comprar', 40, 40, 30, 'gold', 0),
    crearTexto('Velocidad: ' + precioVelocidad + ' monedas, T para comprar', canvas.width - 100, 40, 30, 'gold', 1),
    crearTexto('Daño: ' + precioDaño + ' monedas, F para comprar', 40, canvas.height - 40, 30, 'gold', 0),
    crearTexto('Cadencia: ' + precioCadencia + ' monedas, G para comprar', canvas.width - 100, canvas.height - 40, 30, 'gold', 1),
    crearTexto('Presione Enter para continuar', canvas.width / 2, canvas.height - 100, 36, 'white', 0.5)
];

//Controles (se muestran sobre la pantalla principal)
let textosControles = [
    crearTexto('CONTROLES', canvas.width / 2, 150, 70, '#d4af37', 0.5),
    crearTexto('W A S D: Movimiento', canvas.width / 2, 300, 36, 'white', 0.5),
    crearTexto('Flechas: disparar', canvas.width / 2, 370, 36, 'white', 0.5),
    crearTexto('P: pausa', canvas.width / 2, 440, 36, 'white', 0.5),
    crearTexto('R / T / F / G: comprar en la tienda', canvas.width / 2, 510, 36, 'white', 0.5),
    crearTexto('Enter: Saltar tienda', canvas.width / 2, 580, 36, 'white', 0.5),
    crearTexto('Presione H para volver', canvas.width / 2, 760, 30, 'gold', 0.5)
];

//GAME OVER
let gameOverText = Text({
    text: 'GAME OVER',
    font: '60px Times New Roman',
    color: 'red',
    x: canvas.width/2,
    y: canvas.height/2,
    anchor: {x: 0.5, y: 0.5}
})

//Periodo de compra
let gameCompraText = Text({
    text: 'TIENDA',
    font: '60px Times New Roman',
    color: 'blue',
    x: canvas.width/2,
    y: 100,
    anchor: {x: 0.5, y: 0.5}
})

//Textos
//Textos
//Pantalla de inicio
let textoTitulo = Text({
    text: 'Svyatoy',
    font: '150px MedievalSharp',
    color: '#d4af37',
    x: canvas.width / 2,
    y: canvas.height / 6,
    anchor: {x: 0.5, y: 0.5}
});

let textoComenzar = Text({
    text: 'Presione N para comenzar el juego.',
    font: '34px MedievalSharp',
    color: 'white',
    x: canvas.width * 0.65,
    y: 400,
    anchor: {x: 0.5, y: 0.5}
});

let textoControles = Text({
    text: 'Presione H para ver controles.',
    font: '34px MedievalSharp',
    color: 'white',
    x: canvas.width * 0.65,
    y: 500,
    anchor: {x: 0.5, y: 0.5}
});

//Declaracion de sprites
//Jugador
let ilya = Sprite({
    x: canvas.width /2,
    y: canvas.height/2,
    width: 75,
    height: 75,
    vida: 3,
    velocidad: 6
});

//Arreglos
let balas = [];
let roks = [];
let oleadas = [];
let tipoRoks = [
    {velocidad: 2, vida: 50, width: 50, height: 50},
    {velocidad: 3, vida: 70, width: 50, height: 50},
    {velocidad: 4, vida: 85, width: 50, height: 50},
    {velocidad: 5, vida: 100, width: 50, height: 50},
    {velocidad: 6, vida: 150, width: 50, height: 50}
]

//Funciones
//Movimiento del Jugador
//Función auxiliar
function crearTexto(texto, x, y, tamano, color, anclaX){
    return Text({
        text: texto,
        font: tamano + 'px MedievalSharp',
        color: color,
        x: x,
        y: y,
        anchor: {x: anclaX, y: 0.5}
    });
}


//Movimiento Jugador
function movimientoIlya(){
    if(keyPressed('w') && ilya.y > 0) ilya.y -= ilya.velocidad;

    if(keyPressed('s') && ilya.y < canvas.height - ilya.height) ilya.y += ilya.velocidad;
        
    if(keyPressed('a') && ilya.x > 0) ilya.x -= ilya.velocidad;
        
    if(keyPressed('d') && ilya.x < canvas.width - ilya.width) ilya.x += ilya.velocidad;        
}

//Movimiento de los Roks
function movimientoRok(rok){
    if(ilya.x > rok.x) rok.x += rok.velocidad;
    if(ilya.x < rok.x) rok.x -= rok.velocidad;
    if(ilya.y < rok.y) rok.y -= rok.velocidad;
    if(ilya.y > rok.y) rok.y += rok.velocidad;
}

//Disparos
function disparoIlya(){
    if(keyPressed('arrowright') && cooldownDisparo == 0){
        balas.push(Sprite({
            x: ilya.x + ilya.width,
            y: ilya.y + ilya.height / 2 - anchoBala / 2,
            width: largoBala,
            height: anchoBala,
            color: 'red',
            dx: velocidadDisparo,
            dy: 0,
            activa: true
        }
    ));
    cooldownDisparo = cadenciaDisparo;
    }

    if(keyPressed('arrowup') && cooldownDisparo == 0){
        balas.push(Sprite({
            x: ilya.x + ilya.width / 2 - anchoBala / 2,
            y: ilya.y - largoBala,
            width: anchoBala,
            height: largoBala,
            color: 'red',
            dx: 0,
            dy: -velocidadDisparo,
            activa: true
        }
    ));
    cooldownDisparo = cadenciaDisparo;
    }

    if(keyPressed('arrowleft') && cooldownDisparo == 0){
        balas.push(Sprite({
            x: ilya.x - largoBala,
            y: ilya.y + ilya.height / 2 - anchoBala / 2,
            width: largoBala,
            height: anchoBala,
            color: 'red',
            dx: -velocidadDisparo,
            dy: 0,
            activa: true
        }
    ));
    cooldownDisparo = cadenciaDisparo;
    }

    if(keyPressed('arrowdown') && cooldownDisparo == 0){
        balas.push(Sprite({
            x: ilya.x + ilya.width / 2 - anchoBala / 2,
            y: ilya.y + ilya.height,
            width: anchoBala,
            height: largoBala,
            color: 'red',
            dx: 0,
            dy: velocidadDisparo,
            activa: true
        }
    ));
    cooldownDisparo = cadenciaDisparo;
    }
}

//Compras
onKey('r', function(){
    if(periodoCompra && monedas >= precioCorazon && ilya.vida < vidaMaxima){
        monedas -= precioCorazon;
        ilya.vida +=1
    }
})

onKey('t', function(){
    if(periodoCompra && monedas >= precioVelocidad && ilya.velocidad < velocidadMaxima){
        monedas -= precioVelocidad;
        ilya.velocidad += 1;
    }
})

onKey('f', function(){
    if(periodoCompra && monedas >= precioDaño && dañoBala < dañoMaximo){
        monedas -= precioDaño;
        dañoBala += 5;
    }
})

onKey('g', function(){
    if(periodoCompra && monedas >= precioCadencia && cadenciaDisparo > cadenciaMaxima){
        monedas -= precioCadencia;
        cadenciaDisparo -= 5;
    }
})

//Volver a la pantalla principal
onKey('x', function(){
    if(gameOver == true || pausa == true){
        pantallaCarga = true;
        iniciarJuego();
    }
})

//Continuar
onKey('enter', function(){
    if(periodoCompra){
        periodoCompra = false;
        cooldownDaño = invulnerabilidad;
        oleadaActual += 1;
        generarOleada(oleadaActual, cantidadRoks);
    }
})

onKey('p', function(){
    if(pausa == false){
        pausa = true
    }else
        pausa = false
})

//Nuevo Juego
onKey('n', function(){
    if((pantallaCarga == true && mostrarControles == false)|| gameOver == true){
        pantallaCarga = false;
        iniciarJuego();
    }
})

onKey('h', function(){
    if(pantallaCarga == true){
        mostrarControles = !mostrarControles;
    }
})

function iniciarJuego(){
    monedas = 0;
    oleadaActual = 1;
    cantidadRoks = 3;
    velocidadDisparo = 15;
    cadenciaDisparo = 30; //ASD
    ilya.velocidad = 6;
    dañoBala = 15; //ASD
    cooldownDisparo = 0;
    cooldownDaño = 0;
    periodoCompra = false;
    pausa = false;
    ilya.vida = 3
    roks = [];
    balas = [];
    oleadas = [];
    ilya.x = canvas.width /2;
    ilya.y = canvas.height/2;
    generarOleada(1, cantidadRoks)
    gameOver = false;
}

//Oleadas
function generarOleada(numero, cantidad){
    let tipos
    let x
    let y
    let tipo
    let indice

    if(numero <= 6){
        tipos = 2;
        cantidadRoks = 3;
    }else if(numero <= 9){
        tipos = 3;
        cantidadRoks = 5;
    }else{
        tipos = 5;
        cantidadRoks = 7;
    }

    for(let i = 0; i < cantidad; i++){
        indice = Math.floor(Math.random()* tipos);
        tipo = tipoRoks[indice]

        do{
            x = Math.floor(Math.random()*(canvas.width - tipo.width));
            y = Math.floor(Math.random()*(canvas.height - tipo.height));
        }while (Math.abs(x - ilya.x) < 250 && Math.abs(y - ilya.y) < 250)

        roks.push(Sprite({
            ...tipo, x: x, y:y, oleada: numero
        }));
    }

    oleadas.push({
        numero: numero,
        tiempo: 300,
        eliminada: false,
        recompensa: 20,
        bonus: 10
    });
}



let loop = GameLoop({
    update: function(){

        vidaHUD.textContent = ilya.vida;
        monedasHUD.textContent = monedas;
        oleadaHUD.textContent = oleadaActual;
        velocidadHUD.textContent = ilya.velocidad;
        cadenciaHUD.textContent = cadenciaDisparo;
        dañoHUD.textContent = dañoBala;
        
        let actual = oleadas.find(o => o.numero == oleadaActual);
        if(actual){
            tiempoHUD.textContent = Math.ceil(actual.tiempo / 60);
        }

        if(gameOver) return;
        if(pantallaCarga) return;

        //PeriodoCompra
        if(periodoCompra) return;

        //Pausa
        if(pausa) return

        //Movimiento
        movimientoIlya();
        for(let rok of roks){
            movimientoRok(rok);
        }

        //Disparos
        disparoIlya();
        if(cooldownDisparo > 0) cooldownDisparo -= 1;
        for(let bala of balas){
            bala.update();
        }

        //Colisiones y filtros
        for(let bala of balas){
            for(let rok of roks){
                if(collides(bala, rok)){
                    rok.vida -= dañoBala;
                    bala.activa = false;
                }
            }
        }

        roks = roks.filter(rok => rok.vida > 0)
        balas = balas.filter(bala => bala.y > 0 - bala.height && bala.x > 0 - bala.width && bala.y < canvas.height && bala.x < canvas.width && bala.activa)

        //Oleadas
        for(let oleada of oleadas){
            if(oleada.tiempo > 0) oleada.tiempo -= 1;
            if(!oleada.eliminada && !roks.some(rok => rok.oleada == oleada.numero)){
                monedas += oleada.recompensa;
                if(oleada.tiempo > 0){
                    monedas += oleada.bonus;
                }
                oleada.eliminada = true;
            }
            if(oleada.tiempo == 0 && oleada.numero == oleadaActual){
                if(oleadaActual % rondasParaTienda == 0){
                    if(roks.length == 0){
                        periodoCompra = true
                    }
                }else{
                    oleadaActual += 1;
                    generarOleada(oleadaActual, cantidadRoks);
                }
            }
        }

        oleadas = oleadas.filter(o => o.numero == oleadaActual || !(o.eliminada && o.tiempo == 0));

        for(let rok of roks){
            if(collides(rok, ilya) && cooldownDaño == 0){
                ilya.vida -= 1;
                cooldownDaño = invulnerabilidad;
            }
        }

        if(cooldownDaño > 0) cooldownDaño -= 1;

        if(ilya.vida <= 0) gameOver = true;



    },




    render: function(){
        //Fondo
        context.drawImage(imgFondo, 0, 0, canvas.width, canvas.height);

        //ilya
        ilya.render();

        //Disparos
        for(let p of balas){
            p.render();
        }

        //Roks
        for(let rok of roks){
            rok.render();
        }

        context.shadowColor = 'black';
        context.shadowBlur = 8;
        context.shadowOffsetX = 3;
        context.shadowOffsetY = 3;

        //Pausa
        if(pausa && !gameOver && !periodoCompra && !pantallaCarga){
            textoPausaContinuar.render();
            textoPausaMenu.render();
        }

        //GameOver
        if(gameOver == true) {
            context.drawImage(imgGameOver, 0, 0, canvas.width, canvas.height);
            textoGameOver.render();
        }

        //Periodo Compra
        if(periodoCompra){
            context.drawImage(imgTienda, 0, 0, canvas.width, canvas.height);
            for(let t of textosTienda){
                t.render();
            }
        }

        //Pantalla de carga
        if(pantallaCarga == true){
            context.drawImage(imgMainScreen, 0, 0, canvas.width, canvas.height);

            if(mostrarControles){
                context.fillStyle = 'rgba(0, 0, 0, 0.75)';
                context.fillRect(0, 0, canvas.width, canvas.height);
                for(let t of textosControles){
                    t.render();
                }
            }else{
                textoTitulo.render();
                textoComenzar.render();
                textoControles.render();
            }
        }
        context.shadowBlur = 0;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
        }
    });


//Imagenes
Promise.all([
    loadImage('assets/ilya.png'),
    loadImage('assets/rok1.png'),
    loadImage('assets/rok2.png'),
    loadImage('assets/rok3.png'),
    loadImage('assets/rok4.png'),
    loadImage('assets/rok5.png'),
    loadImage('assets/fondo.png'),
    loadImage('assets/tienda.png'),
    loadImage('assets/game_over.png'),
    loadImage('assets/main_screen.png'),
]).then(([imgIlya,imgRok1, imgRok2, imgRok3, imgRok4, imgRok5, fondo, tienda, game_over, main_screen]) => {
    ilya.image = imgIlya
    tipoRoks[0].image = imgRok1;
    tipoRoks[1].image = imgRok2;
    tipoRoks[2].image = imgRok3;
    tipoRoks[3].image = imgRok4;
    tipoRoks[4].image = imgRok5;
    imgFondo = fondo;
    imgTienda = tienda;
    imgGameOver = game_over;
    imgMainScreen = main_screen;

    generarOleada(1,cantidadRoks)
    loop.start();
});
