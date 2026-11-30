'use strict';

(function (global) {
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAKx7qAaznny18hWSmP4LXq-diOsSIfY4E',
    authDomain: 'controle-turmas-fcdbd.firebaseapp.com',
    projectId: 'controle-turmas-fcdbd',
    storageBucket: 'controle-turmas-fcdbd.firebasestorage.app',
    messagingSenderId: '1085299990804',
    appId: '1:1085299990804:web:5e664183d25fe94e416201',
  };

  const STATE_COLLECTION = 'controle_turmas';
  const STATE_DOC_ID = 'estado';
  const DAYS_COLLECTION = 'escalas_diarias';
  const CLIENT_ID = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  let firestore = null;
  let initError = null;

  try {
    if (global.firebase && typeof global.firebase.initializeApp === 'function') {
      const app =
        global.firebase.apps && global.firebase.apps.length > 0
          ? global.firebase.apps[0]
          : global.firebase.initializeApp(FIREBASE_CONFIG);
      firestore = app.firestore();
    }
  } catch (err) {
    initError = err;
    console.error('Erro ao inicializar Firebase:', err);
  }

  function cleanForFirestore(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function dayKeyToDocId(dayKey) {
    return String(dayKey || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\|/g, '__')
      .replace(/[^A-Za-z0-9_-]/g, '_');
  }

  function extractStatePayload(dbObj) {
    const clean = cleanForFirestore(dbObj);
    delete clean.escalasDiarias;
    delete clean._needsSaveAfterMigration;
    delete clean._migratedDayKeys;
    clean.lastClientId = CLIENT_ID;
    return clean;
  }

  async function loadAll() {
    if (!firestore) return { available: false, exists: false, data: null };
    const [stateSnap, daysSnap] = await Promise.all([
      firestore.collection(STATE_COLLECTION).doc(STATE_DOC_ID).get(),
      firestore.collection(DAYS_COLLECTION).get(),
    ]);

    if (!stateSnap.exists) {
      return { available: true, exists: false, data: null };
    }

    const data = stateSnap.data() || {};
    delete data.lastClientId;
    const escalasDiarias = {};
    daysSnap.forEach((doc) => {
      const d = doc.data() || {};
      const key = d.key || (d.data && d.guarda ? `${d.data}|${d.guarda}` : '');
      if (key) {
        const entry = { ...d };
        delete entry.key;
        delete entry.lastClientId;
        escalasDiarias[key] = entry;
      }
    });
    data.escalasDiarias = escalasDiarias;
    return { available: true, exists: true, data };
  }

  async function saveState(dbObj) {
    if (!firestore) return false;
    const payload = extractStatePayload(dbObj);
    await firestore.collection(STATE_COLLECTION).doc(STATE_DOC_ID).set(payload);
    return true;
  }

  async function saveDay(dayKey, dayEntry) {
    if (!firestore || !dayKey || !dayEntry) return false;
    const docId = dayKeyToDocId(dayKey);
    const payload = cleanForFirestore(dayEntry);
    payload.key = dayKey;
    payload.lastClientId = CLIENT_ID;
    await firestore.collection(DAYS_COLLECTION).doc(docId).set(payload);
    return true;
  }

  async function syncAllDays(escalasDiarias) {
    if (!firestore) return false;
    const map = escalasDiarias || {};
    const existingSnap = await firestore.collection(DAYS_COLLECTION).get();
    const keepIds = new Set();
    const ops = [];

    Object.keys(map).forEach((dayKey) => {
      const entry = map[dayKey];
      if (!entry) return;
      const docId = dayKeyToDocId(dayKey);
      keepIds.add(docId);
      const payload = cleanForFirestore(entry);
      payload.key = dayKey;
      payload.lastClientId = CLIENT_ID;
      ops.push({
        type: 'set',
        ref: firestore.collection(DAYS_COLLECTION).doc(docId),
        payload,
      });
    });

    existingSnap.forEach((doc) => {
      if (!keepIds.has(doc.id)) {
        ops.push({ type: 'delete', ref: doc.ref });
      }
    });

    const CHUNK = 400;
    for (let i = 0; i < ops.length; i += CHUNK) {
      const batch = firestore.batch();
      const slice = ops.slice(i, i + CHUNK);
      slice.forEach((op) => {
        if (op.type === 'set') batch.set(op.ref, op.payload);
        else batch.delete(op.ref);
      });
      await batch.commit();
    }
    return true;
  }

  function subscribe({ onStateChange, onDayChange, onDayRemoved }) {
    if (!firestore) return () => {};

    let stateReady = false;
    const unsubState = firestore
      .collection(STATE_COLLECTION)
      .doc(STATE_DOC_ID)
      .onSnapshot(
        (snap) => {
          if (!stateReady) {
            stateReady = true;
            return;
          }
          if (!snap.exists || snap.metadata.hasPendingWrites) return;
          const data = snap.data() || {};
          if (data.lastClientId === CLIENT_ID) return;
          delete data.lastClientId;
          if (onStateChange) onStateChange(data);
        },
        (err) => console.error('Erro na sincronização em tempo real (estado):', err)
      );

    let daysReady = false;
    const unsubDays = firestore.collection(DAYS_COLLECTION).onSnapshot(
      (snap) => {
        if (!daysReady) {
          daysReady = true;
          return;
        }
        if (snap.metadata.hasPendingWrites) return;
        snap.docChanges().forEach((change) => {
          const d = change.doc.data() || {};
          if (d.lastClientId === CLIENT_ID) return;
          const key = d.key || (d.data && d.guarda ? `${d.data}|${d.guarda}` : '');
          if (!key) return;
          if (change.type === 'removed') {
            if (onDayRemoved) onDayRemoved(key);
          } else {
            const entry = { ...d };
            delete entry.key;
            delete entry.lastClientId;
            if (onDayChange) onDayChange(key, entry);
          }
        });
      },
      (err) => console.error('Erro na sincronização em tempo real (escalas):', err)
    );

    return () => {
      unsubState();
      unsubDays();
    };
  }

  global.TurmasFirebase = {
    clientId: CLIENT_ID,
    isAvailable: () => Boolean(firestore),
    getInitError: () => initError,
    dayKeyToDocId,
    loadAll,
    saveState,
    saveDay,
    syncAllDays,
    subscribe,
  };
})(window);
