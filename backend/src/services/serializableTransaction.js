const RETRYABLE_TRANSACTION_CODE = 'P2034';

export async function withSerializableTransaction(client, operation, { maxRetries = 3 } = {}) {
  let attempt = 0;
  while (true) {
    try {
      return await client.$transaction(operation, { isolationLevel: 'Serializable' });
    } catch (error) {
      if (error?.code !== RETRYABLE_TRANSACTION_CODE || attempt >= maxRetries) throw error;
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, attempt * 10));
    }
  }
}
