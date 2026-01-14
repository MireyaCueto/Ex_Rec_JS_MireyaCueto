//URL BASE:
const baseURL = 'https://pokeapi.co/api/v2/'

//EJERCICIO 1:
async function getPokemons() {
    rellenaSelect()

    const select = document.getElementById('select') //recupero el select
    const tipo = select.value //cojo la categoria de su valor
    let pokemons = [] //array base

    const resp = await fetch(`${baseURL}/type/${tipo}`);
    if (!resp.ok) throw new Error(`Error ${resp.status}`);

    const datos = await resp.json();
    const urls = datos.pokemon.slice(0, 20).map(p => p.pokemon.url);

    const pokemones = await Promise.all(
        urls.map(async (url) => {
            const r = await fetch(url);
            const d = await r.json();
            return {
                id: d.id,
                nombre: d.name.charAt(0).toUpperCase() + d.name.slice(1),
                tipos: d.types.map(t => t.type.name).join(', '),
                peso: (d.weight / 10).toFixed(1),
                altura: (d.height / 10).toFixed(1)
            };
        })
    );
    return pokemones
}

async function rellenaSelect() {
    const select = document.getElementById('select')

    return fetch(`${baseURL}type`)
        .then(res => res.ok ? res.json() : Promise.reject("Error al obtener tipos"))
        .then(data => {

            const tipos = [];
            data.results.forEach(d => {
                const opt = document.createElement("option");
                if (!tipos.includes(d.name)) {
                    tipos.push(d.name);
                    opt.value = d.name;
                    opt.textContent = d.name;
                    select.appendChild(opt);
                }
            });

        })
}

async function pintaPokemonsPorTipo() {
    const pokemons = await getPokemons() //recojo los pokemons por tipo

    let longitud = 0 //miro longitud para mostrar resultados
    pokemons.forEach((producto) => {
        longitud++
    })

    if(longitud == 0) { //no hay datos
        const divAlert = document.createElement('div')
        console.log('No hay datos');

        divAlert.innerHTML = '<div class="alert alert-danger" role="alert">No hay datos</div>'
        document.body.appendChild(divAlert)
    } else {
        pintaPokemosPesados(pokemons) //ejercicio 3

        const tbody = document.getElementById('tbody') //recupero el body de la tabla
        tbody.innerHTML = '' //lo seteo en blanco
        pokemons.forEach(pokemon => { //bucle para crear filas con los datos por cada producto
            console.log(pokemon)
            const tr = document.createElement('tr')
            
            const tdNombre = document.createElement('td')

            console.log(pokemon.name)
            tdNombre.textContent = pokemon.nombre

            tr.appendChild(tdNombre)

            tbody.appendChild(tr)

        });

        ejecutarConRetraso(() => { //ejercicio 8
            const div = document.getElementById('cargado-correcto')
            div.innerHTML = ''
            div.innerHTML = '<div class="alert alert-success" role="alert">Productos cargados correctamente (mensaje mostrado con retraso)</div>'

            // El mensaje desaparece después de 3 segundos
            setTimeout(() => {
                div.innerHTML = "";
            }, 3000);
        })
    }
}

//EJERCICIO 2:
function filtra() {
    const inputBuscador = document.querySelector("#buscador input"); // el input REAL
    const tabla = document.getElementById("tabla");
    const tbody = document.getElementById("tbody");
    const mensaje = document.getElementById("mensaje");
    const select = document.getElementById('select') //recupero el select
    const tipo = select.value //cojo la categoria de su valor

    mensaje.innerHTML = "";
    tabla.style.display = "none";

    // PETICIÓN
    fetch(`${baseURL}/type/${tipo}`)
        .then(res => res.ok ? res.json() : Promise.reject("Error al obtener productos"))
        .then(data => {

            // Cada vez que se escribe en el input:
            const texto = inputBuscador.value.toLowerCase().trim();

            tbody.innerHTML = "";
            let i = 1;

            console.log('POKEMONS BUSCADOR')
            // Filtrar productos por título
            console.log(data.pokemon[0].pokemon)
            const filtrados = data.pokemon.filter(pokemon => 
                pokemon.pokemon.name.toLowerCase().includes(texto)
            );

            // Pintar resultados
            filtrados.forEach(pokemon => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
          <td>${pokemon.pokemon.name}</td>
        `;
                tbody.appendChild(tr);
            });

            // Mostrar tabla solo si hay resultados
            tabla.style.display = filtrados.length > 0 ? "table" : "none";

        })
        .catch(err => {
            mensaje.innerHTML = `<p style="color:red;">${err}</p>`;
        });
}

//EJERCICIO 3:
function pintaPokemosPesados(pokemons) {
    let masPesado
    let masLigero
    let menorPeso = 99999999999
    let mayorPeso = 0
    pokemons.forEach((pokemon) => { //recorro los productos comparando precios
        if (menorPeso > pokemon.peso) {
            menorPeso = pokemon.peso
            masLigero = pokemon
        }
        if (mayorPeso < pokemon.peso) {
            mayorPeso = pokemon.peso
            masPesado = pokemon
        }
    })
    const div = document.getElementById('mensaje') //muestro los resultados en su div correspondiente
    div.innerHTML = ''
    div.innerHTML = `<div class="alert alert-primary" role="alert">El pokemon más pesado es: ${masPesado.nombre} - ${masPesado.peso}kg.<br> El pokemon mas ligero es: ${masLigero.nombre} - ${masLigero.peso}kg </div>`

    // El mensaje desaparece después de 4 segundos
    setTimeout(() => {
        div.innerHTML = "";
    }, 4000);
}

//EJERCICIO 4:
async function cargaDosTipos() {

    //escojo el endpoint de dos categorias
    const url1 = `${baseURL}/type/1`
    const url2 = `${baseURL}/type/2`
    const endpoints = [url1,url2]

    const inicio = performance.now(); //para calcular cuanto tarda la peticion en hacerse
    
    //hago con una sola peticion las peticiones a ambos endpoints
    const promesas = endpoints.map((elemento) => {
        return fetch(elemento).then((response  => {
            if (!response.ok)
                throw new Error('Error') 
            return response.json()
        })
    )})
   
    //guardo los productos resultantes
    const pokemons = await Promise.all(promesas).then((data) => data)
    console.log(pokemons);

    const fin = performance.now(); //para calcular cuanto tarda la peticion en hacerse
    console.log("Tiempo:", fin - inicio, "ms"); //Hago el cálculo y lo muestro por consola

    //Para unir todos los resultados en un mismo array (y saber cuántos hay en total):
    let totalPokemons = 0
    let pokemonsTotales = []
    console.log('POKEMONS')
    console.log(pokemons)

    pokemons.forEach((elemento) => {
        elemento.pokemon.forEach((pokemon) => {
            if (pokemon != null) {
                pokemonsTotales.push(pokemon) //meto productos en el array final
                totalPokemons++
            }
        })   
    });

    console.log(pokemonsTotales);
    
    console.log(totalPokemons);

    //muestro mensaje con el total de productos cargados
    const div = document.getElementById('mensaje')
    div.innerHTML = ''
    div.innerHTML = `<div class="alert alert-success" role="alert">Se han cargado ${totalPokemons} pokemons de ambos tipos</div>`

    // El mensaje desaparece después de 3 segundos
    setTimeout(() => {
        div.innerHTML = "";
    }, 3000);
    
}