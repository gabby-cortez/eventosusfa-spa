<script setup>
import { onMounted, ref } from 'vue';
import EventCard from './components/EventCard.vue';
import EventForm from './components/EventForm.vue';
import { getEvents } from './services/eventsApi.js';

const events = ref([]);
const loading = ref(true);
const error = ref('');
const editing = ref(null);
const vista = ref('inicio');
const seleccionado = ref(null);

async function loadEvents() {
  try {
    events.value = await getEvents();
    error.value = '';
  } catch (cause) {
    error.value = `No se pudieron cargar los eventos. ${cause.message}`;
  } finally {
    loading.value = false;
  }
}

function irAInicio() {
  editing.value = null;
  seleccionado.value = null;
  vista.value = 'inicio';
}

function mostrarRegistro() {
  editing.value = null;
  vista.value = 'registrar';
}

function startEditing(event) {
  editing.value = event;
  vista.value = 'registrar';
}

function verDetalle(event) {
  seleccionado.value = event;
  vista.value = 'detalle';
}

async function finishSave() {
  await loadEvents();
  irAInicio();
}

function formatearFecha(valor) {
  return new Date(valor).toLocaleString('es-BO', { dateStyle: 'long', timeStyle: 'short' });
}

function estadoTexto(estado) {
  return estado === 'published' ? 'Publicado' : estado;
}

onMounted(loadEvents);
</script>

<template>
  <header class="encabezado">
    <p class="marca">EventosUSFA</p>
    <nav aria-label="Principal">
      <button type="button" class="enlace" @click="irAInicio">Próximos eventos</button>
      <button type="button" class="enlace" @click="mostrarRegistro">Agregar evento</button>
    </nav>
  </header>

  <main>
    <template v-if="vista === 'inicio'">
      <div class="inicio">
        <h1>Próximos eventos</h1>
        <p>Descubre las actividades de la USFA y regístralas en un solo lugar.</p>
        <button type="button" class="boton-principal" @click="mostrarRegistro">Agregar evento</button>
      </div>

      <section id="eventos">
        <h2>Eventos publicados</h2>
        <p v-if="loading" role="status">Cargando eventos…</p>
        <p v-else-if="error" role="alert">{{ error }}</p>
        <p v-else-if="events.length === 0">No hay eventos publicados.</p>
        <ul v-else class="lista">
          <li v-for="event in events" :key="event.id">
            <EventCard :event="event" @edit="startEditing" />
            <button type="button" class="ver" @click="verDetalle(event)">Ver detalle</button>
          </li>
        </ul>
      </section>
    </template>

    <div v-else-if="vista === 'registrar'" class="bloque">
      <button type="button" class="volver" @click="irAInicio">← Volver a eventos</button>
      <EventForm :event="editing" @saved="finishSave" @cancel="irAInicio" />
    </div>

    <article v-else-if="vista === 'detalle' && seleccionado" class="detalle">
      <button type="button" class="volver" @click="irAInicio">← Volver a eventos</button>
      <p class="etiqueta">Evento</p>
      <h1>{{ seleccionado.title }}</h1>

      <dl class="datos">
        <div>
          <dt>Fecha y hora</dt>
          <dd>{{ formatearFecha(seleccionado.starts_at) }}</dd>
        </div>
        <div>
          <dt>Lugar</dt>
          <dd>{{ seleccionado.venue }}</dd>
        </div>
        <div>
          <dt>Capacidad</dt>
          <dd>{{ seleccionado.capacity }} personas</dd>
        </div>
        <div>
          <dt>Estado</dt>
          <dd>{{ estadoTexto(seleccionado.status) }}</dd>
        </div>
      </dl>

      <h2>Descripción</h2>
      <p class="descripcion">{{ seleccionado.description }}</p>

      <button type="button" class="boton-principal" @click="startEditing(seleccionado)">Editar evento</button>
    </article>
  </main>
</template>