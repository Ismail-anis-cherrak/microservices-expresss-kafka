function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetry(handler, maxRetries, logger, meta) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await handler();
      return;
    } catch (error) {
      lastError = error;
      logger.warn('Consumer handler failed, retrying', {
        ...meta,
        attempt,
        maxRetries,
        error: error.message
      });
      await sleep(attempt * 500);
    }
  }

  throw lastError;
}

module.exports = { withRetry };
