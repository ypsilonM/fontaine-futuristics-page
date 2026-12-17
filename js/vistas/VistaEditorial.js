import { EstadoAplicacion } from '../core/EstadoAplicacion.js';
import { item } from '../utils.js';

export class VistaEditorial {
  constructor(contenedor, param = '') {
    this.contenedor = contenedor;
    const pestanas = ['savoir-faire', 'runway', 'journal'];
    this.pestanaActiva = pestanas.includes(param) ? param : 'savoir-faire';
  }

  render() {
    const casa = EstadoAplicacion.casa;
    
    const section = item('section');
    section.className = 'vista-editorial';
    
    const h2 = item('h2');
    h2.textContent = 'Arte y Creacion';

    const contenido = item('div');
    contenido.className = 'editorial-contenido';

    if (this.pestanaActiva === 'savoir-faire') this.renderSavoirFaire(contenido, casa);
    if (this.pestanaActiva === 'runway') this.renderRunway(contenido, casa);
    if (this.pestanaActiva === 'journal') this.renderJournal(contenido, casa);

    section.append(h2, contenido);
    this.contenedor.replaceChildren(section);
  }

  setFondo(card, url) {
    if (url) card.style.setProperty('--bg-img', `url('../${url}')`);
  }

   renderSavoirFaire(container, casa) {
    const intro = item('p');
    intro.className = 'editorial-intro';
    intro.textContent = 'El saber hacer de nuestra casa. Técnicas, materiales y trabajo artesanal.';

    const grid = item('div');
    grid.className = 'grid-editorial-cards';

    casa.tecnicas.forEach((t, index) => {
      const card = item('article');
      card.className = 'card-editorial card-tecnica';
      this.setFondo(card, t.imagen);

      const num = item('span');
      num.className = 'card-indice';
      num.textContent = `No. ${String(index + 1).padStart(2, '0')}`;

      const h3 = item('h3');
      h3.textContent = t.nombre;

      const divisor = item('div');
      divisor.className = 'card-divisor';
      divisor.textContent = '◆';

      const cat = item('span');
      cat.className = 'categoria-tag';
      cat.textContent = t.categoria || 'Técnica';

      const p = item('p');
      p.textContent = t.descripcion;

      card.append(num, h3, divisor, cat, p);
      grid.append(card);
    });

    container.append(intro, grid);
  }

  renderRunway(container, casa) {
    const intro = item('p');
    intro.className = 'editorial-intro';
    intro.textContent = 'El arte de presentar colecciones en pasarela.';
    container.append(intro);

    const proximos = casa.eventos
      .filter(e => !e.esPasado)
      .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    const pasados = casa.eventos
      .filter(e => e.esPasado)
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    if (proximos.length > 0) {
      const h3 = item('h3');
      h3.className = 'subtitulo-editorial';
      h3.textContent = 'Proximos Eventos';
      container.append(h3);

      const grid = item('div');
      grid.className = 'grid-editorial-cards';

      proximos.forEach(e => {
        const card = item('article');
        card.className = 'card-editorial card-evento';
        this.setFondo(card, e.imagen);

        const estado = item('span');
        estado.className = 'card-estado estado-proximo';
        estado.textContent = 'Próximo';

        const fecha = item('span');
        fecha.className = 'fecha-evento';
        fecha.textContent = e.fecha;

        const h4 = item('h3');
        h4.textContent = e.titulo;

        const lugar = item('p');
        lugar.className = 'lugar-evento';
        lugar.textContent = ` ${e.lugar}`;

        const divisor = item('div');
        divisor.className = 'card-divisor';
        divisor.textContent = '◆';

        const desc = item('p');
        desc.textContent = e.descripcion;

        card.append(estado, fecha, h4, lugar, divisor, desc);
        grid.append(card);
      });

      container.append(grid);
    }

    if (pasados.length > 0) {
      const h3 = item('h3');
      h3.className = 'subtitulo-editorial';
      h3.textContent = 'Archivo de Eventos';
      container.append(h3);

      const grid = item('div');
      grid.className = 'grid-editorial-cards';

      pasados.forEach(e => {
        const card = item('article');
        card.className = 'card-editorial card-evento pasado';
        this.setFondo(card, e.imagen);

        const estado = item('span');
        estado.className = 'card-estado estado-archivo';
        estado.textContent = 'Archivo';

        const fecha = item('span');
        fecha.className = 'fecha-evento';
        fecha.textContent = e.fecha;

        const h4 = item('h3');
        h4.textContent = e.titulo;

        const lugar = item('p');
        lugar.className = 'lugar-evento';
        lugar.textContent = ` ${e.lugar}`;

        card.append(estado, fecha, h4, lugar);
        grid.append(card);
      });

      container.append(grid);
    }
  }

  renderJournal(container, casa) {
    const intro = item('p');
    intro.className = 'editorial-intro';
    intro.textContent = 'Historias, tendencias y el legado de la moda.';

    const lista = item('div');
    lista.className = 'journal-lista';

    const artsOrdenados = [...casa.articulos]
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    artsOrdenados.forEach((a, index) => {
      const article = item('article');
      article.className = 'journal-articulo';

      const figura = item('div');
      figura.className = 'journal-figura';
      if (a.imagen) {
        const img = item('img');
        img.src = a.imagen;
        img.alt = a.titulo;
        img.loading = 'lazy';
        figura.append(img);
      }

      const cuerpo = item('div');
      cuerpo.className = 'journal-cuerpo';

      const meta = item('div');
      meta.className = 'journal-meta';

      const num = item('span');
      num.className = 'journal-num';
      num.textContent = `No. ${String(index + 1).padStart(2, '0')}`;
      meta.append(num);

      if (a.categoria) {
        const kicker = item('span');
        kicker.className = 'journal-kicker';
        kicker.textContent = a.categoria;
        meta.append(kicker);
      }

      const fecha = item('span');
      fecha.className = 'journal-fecha';
      fecha.textContent = new Date(a.fecha).toLocaleDateString('es-MX', {
        year: 'numeric', month: 'long', day: 'numeric'
      });
      meta.append(fecha);

      const h3 = item('h3');
      h3.className = 'journal-titulo';
      h3.textContent = a.titulo;

      const divisor = item('div');
      divisor.className = 'journal-divisor';
      divisor.textContent = '◆';

      const resumen = item('p');
      resumen.className = 'journal-resumen';
      resumen.textContent = a.resumen;

      const pie = item('div');
      pie.className = 'journal-pie';

      const autor = item('span');
      autor.className = 'journal-autor';
      autor.textContent = `— ${a.autor}`;

      pie.append(autor);

      cuerpo.append(meta, h3, divisor, resumen, pie);

      article.append(figura, cuerpo);
      lista.append(article);
    });

    container.append(intro, lista);
  }
}