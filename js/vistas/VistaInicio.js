import { EstadoAplicacion } from '../core/EstadoAplicacion.js';
import { item } from '../utils.js';
import { crearTarjetaPrenda } from '../componentes/TarjetaPrenda.js';

export class VistaInicio {
  constructor(contenedor, param) {
    this.contenedor = contenedor;
    this.param = param;
  }

  render() {
    const casa = EstadoAplicacion.casa;
    const c = casa.conteos();
    const prendasActivas = casa.prendas.filter(p => p.activo);

    const section = item('section');
    section.className = 'vista-inicio';

    const hero = item('div');
    hero.className = 'hero-inicio';
    
    const h1 = item('h1');
    h1.textContent = 'Fontaine';
    
    const lema = item('p');
    lema.className = 'hero-lema';
    lema.textContent = '"El arte de vestir lo eterno"';

    const intro = item('p');
    intro.className = 'hero-intro';
    intro.textContent = 'Alta costura, moda nupcial y quinceañera. Piezas únicas creadas en nuestro atelier, donde la tradición artesanal y el diseño contemporáneo convergen.';

    const stats = item('div');
    stats.className = 'hero-stats';
    stats.innerHTML = `
      <span><strong>${c.prendas}</strong> Diseños Exclusivos</span>
      <span></span>
      <span><strong>${c.colecciones}</strong> Colecciones</span>
    `;

     hero.append(h1, lema, intro, stats); 
    const divisionesContainer = item('div');
    divisionesContainer.className = 'grid-divisiones';

    const divisionesData = [
      { titulo: 'Haute Couture', division: 'gala', desc: 'Gala y Noche' },
      { titulo: 'Bridal Couture', division: 'novia', desc: 'Moda Nupcial' },
      { titulo: 'Quinceañera', division: 'xv', desc: 'XV Años' }
    ];

    divisionesData.forEach(d => {
      const card = item('a');
      card.href = `#/catalogo/${d.division}`;
      card.className = 'card-division';
      card.innerHTML = `
        <h3>${d.titulo}</h3>
        <p>${d.desc}</p>
      `;
      divisionesContainer.append(card);
    });


    const historiaContainer = item('div');
    historiaContainer.className = 'historia-container';

    const historiaTexto = item('div');
    historiaTexto.className = 'historia-texto';

    const h2 = item('h2');
    h2.innerHTML = 'Nuestra Historia';
    const p1 = item('p');
    const strF = item('strong');
    strF.textContent = 'Frank Fontaine';
    p1.append('Fundada en 1925 por el visionario ',strF,', nuestra casa nació en el corazón de la época Art Decó. Inspirada por la geometría, el lujo, Frank creó un atelier donde cada puntada contaba una historia.');
    const str = item('strong');
    str.textContent = 'Alejandro Varela';
    const p2 = item('p');
    p2.append('Hoy, casi un siglo después, Fontaine sigue siendo un refugio para lo extraordinario. Nuestro director creativo actual, ',str,', ha sabido mantener viva la herencia de la casa, fusionando las técnicas de bordado a mano de nuestras abuelas artesanas con siluetas modernas y vanguardistas.');
    const h3 = item('h3');
    h3.textContent = 'Nuestra Filosofía';
    const p3 = item('p');
    p3.textContent = 'Creemos que el verdadero lujo no es el brillo superficial, sino el tiempo. El tiempo que una artesana dedica a bordar un cristal, el tiempo que toma encontrar la seda perfecta. No vendemos vestidos, creamos legados para los momentos más importantes de tu vida.';
    
    historiaTexto.replaceChildren(h2, p1, p2, h3, p3);

    const imagenHistoria = item('div');
    imagenHistoria.className = 'historia-imagen';
    const divmarco = item('div');
    divmarco.className = 'marco-foto';
    divmarco.textContent = 'Atelier Fontaine';
    imagenHistoria.replaceChildren(divmarco);
    historiaContainer.append(historiaTexto, imagenHistoria);

    const destacadosContainer = item('div');
    destacadosContainer.className = 'destacados-container';
    
    const h2Destacados = item('h2');
    h2Destacados.textContent = 'Piezas Destacadas';
    
    const gridDestacados = item('div');
    gridDestacados.className = 'grid-tarjetas';
    const destacadas = prendasActivas.slice(0, 3);
    destacadas.forEach(p => {
      const colNombre = casa.obtenerColeccion(p.coleccionId)?.nombre || '';
      gridDestacados.append(crearTarjetaPrenda(p, colNombre, (id) => {
        EstadoAplicacion.prendaPendiente = id;
        window.location.hash = '#/catalogo'; 
      }));
    });

    destacadosContainer.append(h2Destacados, gridDestacados);

    const aCatalogo = item('a');
    aCatalogo.href = '#/catalogo';
    aCatalogo.className = 'btn-primario btn-centrado';
    aCatalogo.textContent = 'Explorar Todo el Catálogo';

    section.append(hero, divisionesContainer, historiaContainer, destacadosContainer, aCatalogo);
    this.contenedor.replaceChildren(section);
  }
}