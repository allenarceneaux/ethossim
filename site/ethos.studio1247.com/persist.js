(async () => {
  try {
    if (navigator.storage && navigator.storage.persist) {
      const already = await navigator.storage.persisted();
      if (!already) {
        await navigator.storage.persist();
      }
    }
  } catch (err) {
    console.warn("Storage persist request failed:", err);
  }
})();
