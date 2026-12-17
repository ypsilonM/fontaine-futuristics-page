import { item } from '../utils.js';

export function crearTarjetaPrenda(prenda, coleccionNombre = '', onVerDetalle) {
  const article = item('article');
  article.className = 'tarjeta-prenda';

  const marco = item('div');
  marco.className = 'tarjeta-marco';

  const img = item('img');
  img.src = prenda.imagenes[0] || 'recursos/imagenes/placeholder.jpg';
  img.alt = `Vestido ${prenda.nombre}`;
  img.loading = 'lazy';

  marco.append(img);

  const info = item('div');
  info.className = 'tarjeta-info';

  const h3 = item('h3');
  h3.textContent = prenda.nombre;

  const pCat = item('p');
  pCat.className = 'categoria';
  pCat.textContent = `${prenda.categoria} · ${coleccionNombre}`;

  const tema = prenda.detalles?.tema || '';
  let pTema = null;
  if (tema) {
    pTema = item('p');
    pTema.className = 'tematica';
    pTema.textContent = tema;
  }

  const pPrecio = item('p');
  pPrecio.className = 'precio';
  pPrecio.textContent = `$${prenda.precioBase.toLocaleString()} MXN`;

  const btnVer = item('button');
  btnVer.textContent = 'Ver diseño';
  btnVer.className = 'btn-ver btn-marco';
  btnVer.addEventListener('click', () => {
    if (onVerDetalle) onVerDetalle(prenda.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const elementos = [h3, pCat];
  if (pTema) elementos.push(pTema);
  elementos.push(pPrecio, btnVer);
  info.append(...elementos);

  article.append(marco, info);
  return article;
}