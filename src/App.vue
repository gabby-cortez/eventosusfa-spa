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
  <main>
    <h1>Próximos eventos</h1>
    <EventForm :event="editing" @saved="finishSave" @cancel="stopEditing" />
    <p v-if="loading" role="status">Cargando eventos…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <p v-else-if="events.length === 0">No hay eventos publicados.</p>
    <ul v-else>
      <li v-for="event in events" :key="event.id">
        <EventCard :event="event" @edit="startEditing" />
      </li>
    </ul>
  </main>
</template>