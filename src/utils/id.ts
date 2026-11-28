let counter = 0;

/** Small unique id (no crypto.randomUUID, so it also works on plain http). */
export const uid = () => `m${Date.now().toString(36)}${(counter++).toString(36)}`;
