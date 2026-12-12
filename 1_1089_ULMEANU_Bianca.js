//1. Model
let figuri = [], figuraCurenta = null, figuraSelectata = null; //figuri-cele care pot fi folosite, figuraCurenta- utilizata pentru preview inainte sa fie pus pe canvas
let canvas, ctx, w, h; //pentru canvas
let mx=0, my=0; //coordonatele mouse-ului
let x0 = 0, y0 = 0; //coordonatele mouse-ului la momentul inceperii desenarii figurii
class Figura{
    constructor(tip,x,y,w,h,culoare,grosime){
        this.tip = tip;
        this.x = x; 
        this.y = y;
        this.w = w;
        this.h = h;
        this.culoare = culoare; //selectate
        this.grosime = grosime; //selectate
    }
} 
//2. Afisare
function afisare(){
    //fundalul primul ca sa nu acopere figurile
    ctx.fillStyle = document.getElementById("fundal").value;
    ctx.fillRect(0, 0, w, h);

    for( const figura of figuri){
        deseneazaFigura(figura);
    }

    if(figuraCurenta != null){ //pentru preview
        deseneazaFigura(figuraCurenta);
    }

    afisareTabel();
}

function afisareTabel() {
    const tbody = document.querySelector('tbody');
    tbody.innerHTML = "";
    for (let i=0; i<figuri.length; i++) {
        const figura = figuri[i];
        const rand = document.createElement("tr");
        tbody.append(rand);

        if (figuraSelectata === figura) {
            rand.classList.add("selectat");
        }

        const adaugaCelula = (text) => {
            const celula = document.createElement('td');
            celula.innerText = text;
            rand.append(celula);
        }
        adaugaCelula(i);
        adaugaCelula(figura.tip);
        adaugaCelula(figura.x);
        adaugaCelula(figura.y);
        adaugaCelula(figura.w);
        adaugaCelula(figura.h);
    }

    document.querySelector("#propX").value = figuraSelectata ? figuraSelectata.x : "";
    document.querySelector("#propY").value = figuraSelectata ? figuraSelectata.y : "";
    document.querySelector("#propW").value = figuraSelectata ? figuraSelectata.w : "";
    document.querySelector("#propH").value = figuraSelectata ? figuraSelectata.h : "";
}
function deseneazaFigura(figura){
    ctx.strokeStyle = figura.culoare;
    ctx.lineWidth = figura.grosime;
    ctx.beginPath();
    //ctx.ellipse(centruX, centruY, razaX, razaY, rotatie, unghiStart, unghiSfarsit) - din documentatia MDN
    //x+w/2, y+h/2- centrul dreptunghiului in care se afla elipsa
    //math.abs(w)/2- raza=jumatate din latura dreptunghiului 
    if (figura.tip === "elipsa") {
        ctx.ellipse(figura.x + figura.w / 2, figura.y + figura.h / 2, Math.abs(figura.w) / 2, Math.abs(figura.h) / 2, 0, 0, 2 * Math.PI);
    } else if (figura.tip === "dreptunghi") {
        ctx.rect(figura.x, figura.y, figura.w, figura.h);
    } else if (figura.tip === "linie") {
        ctx.moveTo(figura.x, figura.y);
        ctx.lineTo(figura.x + figura.w, figura.y + figura.h);
    }
    ctx.stroke();
}
function setareCoordonate(figura, x0, y0, x1, y1) {
    if (figura.tip === "linie") {
        figura.x = x0;
        figura.y = y0;
        figura.w = x1 - x0;
        figura.h = y1 - y0;
    }
    else {
        figura.x = Math.min(x0, x1);
        figura.y = Math.min(y0, y1);
        figura.w = Math.abs(x0 - x1);
        figura.h = Math.abs(y0 - y1);
    }
}
function mousemove(e) {
    mx = Math.round(e.x - canvas.getBoundingClientRect().x);
    my = Math.round(e.y - canvas.getBoundingClientRect().y);
    if (figuraCurenta != null) {
        setareCoordonate(figuraCurenta, x0, y0, mx, my);
        afisare();
    }
}
function mousedown(e) {
    const instrument = document.querySelector('input[name="instrument"]:checked').value;
    x0 = mx; y0 = my;
    figuraCurenta = new Figura(instrument, x0, y0, 0, 0, document.getElementById("culoare").value, Number(document.getElementById("grosime").value));
    //value la range e text nu numar -> convertesc manual la numar
    //momentan w,h sunt 0 pentru ca acum incepe desenarea
    afisare();
}
function mouseup(e) {
    if (figuraCurenta != null) {
        figuri.push(figuraCurenta);
        figuraCurenta = null;
        afisare();
    }
}

//4. Initializare
function aplicatie(){
    canvas = document.querySelector("canvas");
    ctx = canvas.getContext('2d');
    w = canvas.width; h = canvas.height;
    //fundal 
    document.getElementById("fundal").addEventListener("input",afisare);
    
    canvas.addEventListener("mousemove", mousemove);
    canvas.addEventListener("mousedown", mousedown);
    canvas.addEventListener("mouseup", mouseup);

    //export png+svg
    document.getElementById("btnPng").addEventListener("click", exportPNG);
    document.getElementById("btnSvg").addEventListener("click", exportSVG);

    //posibilitatea de a sterge o figura din tabel
    const tbody = document.querySelector("tbody");
    tbody.addEventListener("click", e => {
        const rand = e.target.closest("tr"); // celula apăsată → rândul ei
        if (!rand) return;

        const figura = figuri[rand.rowIndex - 1]; //-1 din cauza randului din thead
        if (figuraSelectata === figura) {
            figuraSelectata = null; //la al doilea click se deselecteaza figura
        }
        else {
            figuraSelectata = figura;
        }
        afisare();
    });

    //buton stergere figura selectata
    document.getElementById("btnSterge").addEventListener("click", e => {
        //const randSelectat = document.querySelector("tr.selectat"); //am nevoie si de randul selectat ca sa pot sterge si din tabel nu?
        //if (randSelectat) {
        //    figuri.splice(randSelectat.rowIndex-1, 1); //sterg din canvas
        //    randSelectat.remove();
        //    figuraSelectata = null;
        //    afisare();//update afisare pentru modificarea facuta
        //}
        if (figuraSelectata !== null) {
            figuri.splice(figuri.indexOf(figuraSelectata), 1); // pozitia ei, apoi stergere
            figuraSelectata = null;
            afisare();
        }
    });

    for (const input of document.querySelectorAll("#propX, #propY, #propW, #propH")) {
        input.addEventListener("input", modificarePropietati);
    }
    afisare();
}
function exportPNG() {
    const a = document.createElement("a");
    a.download = "desenPNG.png";
    a.href = canvas.toDataURL("image/png",0.1);
    a.click();
}

function exportSVG() {
    const ns = "http://www.w3.org/2000/svg"; 
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute('xmlns', ns);
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);

    const fundal = document.createElementNS(ns, "rect");
    fundal.setAttribute('x', 0); fundal.setAttribute('y', 0);
    fundal.setAttribute('width', w); fundal.setAttribute('height', h);
    fundal.setAttribute('fill', document.getElementById("fundal").value);
    svg.append(fundal);

    for (const figura of figuri) {
        let elem;
        if (figura.tip === "dreptunghi") {
            elem = document.createElementNS(ns, "rect");
            elem.setAttribute('x', figura.x); elem.setAttribute('y', figura.y);
            elem.setAttribute('width', figura.w); elem.setAttribute('height', figura.h);
        }
        else if (figura.tip === "elipsa") {
            elem = document.createElementNS(ns, "ellipse");
            elem.setAttribute('cx', figura.x + figura.w / 2); elem.setAttribute('cy', figura.y + figura.h / 2);
            elem.setAttribute('rx', Math.abs(figura.w) / 2); elem.setAttribute('ry', Math.abs(figura.h) / 2);
        }
        else {
            elem = document.createElementNS(ns, "line");
            elem.setAttribute('x1', figura.x); elem.setAttribute('y1', figura.y);
            elem.setAttribute('x2', figura.x + figura.w); elem.setAttribute('y2', figura.y + figura.h);
        }
        elem.setAttribute('stroke', figura.culoare);
        elem.setAttribute('stroke-width', figura.grosime);
        elem.setAttribute('fill', 'none');
        svg.append(elem);
    }
    const text = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([text], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'desenSVG.svg';
    a.click();
}
function modificarePropietati(e) {
    if (figuraSelectata === null) return;
    if (e.target.value === "") return; //daca nu e nimic in input nu fac nimic
    figuraSelectata.x = Number(document.querySelector("#propX").value);
    figuraSelectata.y = Number(document.querySelector("#propY").value);
    figuraSelectata.w = Number(document.querySelector("#propW").value);
    figuraSelectata.h = Number(document.querySelector("#propH").value);

    if (figuraSelectata.tip !== "linie") {
        figuraSelectata.w = Math.abs(figuraSelectata.w);
        figuraSelectata.h = Math.abs(figuraSelectata.h);
    }
    afisare();
}
document.addEventListener('DOMContentLoaded', aplicatie);