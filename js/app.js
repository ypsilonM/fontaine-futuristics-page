import { EstadoAplicacion } from './core/EstadoAplicacion.js';
import { GestorVistas } from './core/GestorVistas.js';

async function iniciar() {
  try {
    await EstadoAplicacion.inicializar();
    const gestor = new GestorVistas('app');

    const manejarRuta = () => {
      let hash = location.hash.replace('#/', '') || 'inicio';
      const partes = hash.split('/');
      const vista = partes[0];
      const param = partes[1] || '';
      
      document.querySelectorAll('#nav-principal a').forEach(a => {
        a.classList.toggle('activo', a.getAttribute('href') === `#/${vista}`);
      });

      gestor.navegar(vista, param);
    };

    window.addEventListener('hashchange', manejarRuta);
    if (!location.hash){
      location.hash = '#/inicio';
    }else{
      manejarRuta();
    }

  } catch (error) {
    document.getElementById('app').textContent = "Error al cargar";
  }
}

iniciar();

function initMenu() {
  const grupos = document.querySelectorAll('.nav-grupo');

  grupos.forEach(grupo => {
    const boton = grupo.querySelector('.nav-titulo');
    if (!boton) return;

    boton.addEventListener('click', (e) => {
      e.preventDefault();
      if (grupo.classList.contains('open')) {
        grupo.classList.remove('open');
      } else {
        grupos.forEach(g => g.classList.remove('open'));
        grupo.classList.add('open');
      }
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-grupo')) {
      grupos.forEach(g => g.classList.remove('open'));
    }
  });
  document.querySelectorAll('.nav-submenu a').forEach(enlace => {
    enlace.addEventListener('click', () => {
      grupos.forEach(g => g.classList.remove('open'));
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  });
}
document.addEventListener('DOMContentLoaded', initMenu);