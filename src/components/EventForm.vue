<script setup>
import { reactive, ref, watch } from 'vue';
import { createEvent, updateEvent } from '../services/eventsApi.js';

const props = defineProps({
  event: { type: Object, default: null },
});
const emit = defineEmits(['saved', 'cancel']);

const emptyForm = {
  title: '',
  description: '',
  starts_at: '',
  venue: '',
  capacity: 30,
  status: 'published',
};

const form = reactive({ ...emptyForm });
const errors = ref({});
const formError = ref('');
const success = ref('');
const saving = ref(false);

// Carga los datos del evento seleccionado, o limpia el formulario si no hay ninguno.
function fillForm(event) {
  if (!event) {
    Object.assign(form, emptyForm);
    return;
  }
  Object.assign(form, {
    title: event.title,
    description: event.description,
    starts_at: event.starts_at.slice(0, 16),
    venue: event.venue,
    capacity: event.capacity,
    status: event.status,
  });
}

watch(() => props.event, fillForm, { immediate: true });

async function submit() {
  saving.value = true;
  errors.value = {};
  formError.value = '';
  success.value = '';
  try {
    if (props.event) {
      await updateEvent(props.event.id, { ...form });
      success.value = 'Evento actualizado correctamente.';
    } else {
      await createEvent({ ...form });
      success.value = 'Evento guardado correctamente.';
      Object.assign(form, emptyForm);
    }
    emit('saved');
  } catch (cause) {
    // Con 422 se conservan los datos para que la persona los corrija.
    if (cause.status === 422) {
      errors.value = cause.errors;
    } else {
      formError.value = cause.message;
    }
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form novalidate @submit.prevent="submit">
    <h2>{{ event ? 'Editar evento' : 'Registrar evento' }}</h2>

    <label for="title">Nombre del evento</label>
    <input id="title" v-model="form.title" :aria-invalid="Boolean(errors.title)"
      :aria-describedby="errors.title ? 'error-title' : undefined">
    <p v-if="errors.title" id="error-title" role="alert">{{ errors.title[0] }}</p>

    <label for="description">Descripción</label>
    <textarea id="description" v-model="form.description" :aria-invalid="Boolean(errors.description)"
      :aria-describedby="errors.description ? 'error-description' : undefined"></textarea>
    <p v-if="errors.description" id="error-description" role="alert">{{ errors.description[0] }}</p>

    <label for="starts_at">Fecha y hora</label>
    <input id="starts_at" type="datetime-local" v-model="form.starts_at" :aria-invalid="Boolean(errors.starts_at)"
      :aria-describedby="errors.starts_at ? 'error-starts_at' : undefined">
    <p v-if="errors.starts_at" id="error-starts_at" role="alert">{{ errors.starts_at[0] }}</p>

    <label for="venue">Lugar</label>
    <input id="venue" v-model="form.venue" :aria-invalid="Boolean(errors.venue)"
      :aria-describedby="errors.venue ? 'error-venue' : undefined">
    <p v-if="errors.venue" id="error-venue" role="alert">{{ errors.venue[0] }}</p>

    <label for="capacity">Capacidad</label>
    <input id="capacity" type="number" min="1" v-model.number="form.capacity" :aria-invalid="Boolean(errors.capacity)"
      :aria-describedby="errors.capacity ? 'error-capacity' : undefined">
    <p v-if="errors.capacity" id="error-capacity" role="alert">{{ errors.capacity[0] }}</p>

    <label for="status">Estado</label>
    <select id="status" v-model="form.status" :aria-invalid="Boolean(errors.status)"
      :aria-describedby="errors.status ? 'error-status' : undefined">
      <option value="draft">Borrador</option>
      <option value="published">Publicado</option>
      <option value="cancelled">Cancelado</option>
    </select>
    <p v-if="errors.status" id="error-status" role="alert">{{ errors.status[0] }}</p>

    <button type="submit" :disabled="saving">
      {{ saving ? 'Guardando…' : event ? 'Guardar cambios' : 'Guardar' }}
    </button>
    <button v-if="event" type="button" @click="emit('cancel')">Cancelar edición</button>

    <p v-if="formError" role="alert">{{ formError }}</p>
    <p v-if="success" role="status">{{ success }}</p>
  </form>
</template>