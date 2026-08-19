import { onSnapshot } from 'mobx-state-tree';
import storage from '../../utils/local-storage';
import { RootStoreModel, RootStore } from './root-store';
import { Environment } from '../environment';
//import * as storage from "../../utils/mobile-storage"

/**
 * The key we'll be saving our state as within async storage.
 */
const ROOT_STATE_STORAGE_KEY = 'root';
const STORAGE_BOOT_TIMEOUT_MS = 1000;

function loadStoredRootState() {
  return Promise.race([
    storage.getItem(ROOT_STATE_STORAGE_KEY),
    new Promise((resolve) => {
      window.setTimeout(() => resolve({}), STORAGE_BOOT_TIMEOUT_MS);
    }),
  ]);
}

/**
 * Setup the environment that all the models will be sharing.
 *
 * The environment includes other functions that will be picked from some
 * of the models that get created later. This is how we loosly couple things
 * like events between models.
 */
export async function createEnvironment() {
  const env = new Environment();
  await env.setup();
  return env;
}

/**
 * Setup the root state.
 */
export async function setupRootStore() {
  let rootStore: RootStore;
  let data: any;

  // prepare the environment that will be associated with the RootStore.
  const env = await createEnvironment();
  try {
    // load data from storage
    data = (await loadStoredRootState()) || {};
    rootStore = RootStoreModel.create(data, env);
  } catch (e:any) {
    // if there's any problems loading, then let's at least fallback to an empty state
    // instead of crashing.
    rootStore = RootStoreModel.create({}, env);

    // but please inform us what happened
    console.error(e.message, null);
  }

  // track changes & save to storage
  onSnapshot(rootStore, (snapshot) =>
    storage.setItem(ROOT_STATE_STORAGE_KEY, snapshot)
  );

  return rootStore;
}
export const localStorage = storage;
