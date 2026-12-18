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

function estaVacio(valor) {
  return !String(valor ?? '').trim();
}

// Revisa los campos obligatorios antes de enviar y muestra un aviso debajo de cada uno.
function validar() {
  const nuevosErrores = {};

  if (estaVacio(form.title)) {
    nuevosErrores.title = ['El nombre del evento es obligatorio.'];
  }
  if (estaVacio(form.starts_at)) {
    nuevosErrores.starts_at = ['Elige la fecha y hora del evento.'];
  }
  if (estaVacio(form.venue)) {
    nuevosErrores.venue = ['El lugar es obligatorio.'];
  }
  if (!form.capacity || form.capacity < 1) {
    nuevosErrores.capacity = ['La capacidad debe ser de al menos 1 persona.'];
  }

  errors.value = nuevosErrores;
  return Object.keys(nuevosErrores).length === 0;
}

async function submit() {
  formError.value = '';
  success.value = '';

  if (!validar()) {
    formError.value = 'Revisa los campos marcados en rojo antes de guardar.';
    return;
  }

  saving.value = true;
  errors.value = {};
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