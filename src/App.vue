<script setup>
import { onMounted, ref } from 'vue';
import EventCard from './components/EventCard.vue';
import EventForm from './components/EventForm.vue';
import { getEvents } from './services/eventsApi.js';

const events = ref([]);
const loading = ref(true);
const error = ref('');
const editing = ref(null);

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

function startEditing(event) {
  editing.value = event;
}

function stopEditing() {
  editing.value = null;
}

async function finishSave() {
  editing.value = null;
  await loadEvents();
}

onMounted(loadEvents);
</script>

<template>
  <header class="encabezado">
    <p class="marca">EventosUSFA</p>
    <nav aria-label="Principal">
      <a href="#eventos">Próximos eventos</a>
      <a href="#registrar">Registrar evento</a>
    </nav>
  </header>

  <main>
    <div class="inicio">
      <h1>Próximos eventos</h1>
      <p>Descubre las actividades de la USFA y regístralas en un solo lugar.</p>
    </div>

    <div id="registrar" class="bloque">
      <h2>{{ editing ? 'Editar evento' : 'Registrar evento' }}</h2>
      <EventForm :event="editing" @saved="finishSave" @cancel="stopEditing" />
    </div>

    <section id="eventos">
      <h2>Eventos publicados</h2>
      <p v-if="loading" role="status">Cargando eventos…</p>
      <p v-else-if="error" role="alert">{{ error }}</p>
      <p v-else-if="events.length === 0">No hay eventos publicados.</p>
      <ul v-else class="lista">
        <li v-for="event in events" :key="event.id">
          <EventCard :event="event" @edit="startEditing" />
        </li>
      </ul>
    </section>
  </main>
</template>