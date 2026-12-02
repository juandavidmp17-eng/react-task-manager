
import { useState, useEffect } from 'react';

function useLocalStorage(itemName, initialValue) {
  const [item, setItem] = useState(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const retrieveData = async () => {
      setLoading(true);
      setError(false);

      try {
        // Simulamos una operación asíncrona.
        await new Promise(resolve => setTimeout(resolve, 2000));

        const savedItem = window.localStorage.getItem(itemName);

        if (savedItem !== null) {
          const parsedItem = JSON.parse(savedItem);

          // Validamos que los datos tengan el tipo esperado.
          if (
            Array.isArray(initialValue) &&
            !Array.isArray(parsedItem)
          ) {
            throw new Error('Los datos almacenados no tienen el formato esperado.');
          }

          if (!cancelled) {
            setItem(parsedItem);
          }
        } else {
          if (!cancelled) {
            setItem(initialValue);
          }
        }
      } catch (error) {
        console.error('Error recuperando datos:', error);

        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    retrieveData();

    return () => {
      cancelled = true;
    };
  }, [itemName, initialValue, retryCount]);

  function saveItem(newItem) {
    try {
      if (
        Array.isArray(initialValue) &&
        !Array.isArray(newItem)
      ) {
        throw new Error('El valor debe ser un array.');
      }

      window.localStorage.setItem(
        itemName,
        JSON.stringify(newItem)
      );

      setItem(newItem);
      setError(false);
    } catch (error) {
      console.error('Error guardando datos:', error);
      setError(true);
    }
  }

  function retry() {
    setRetryCount(previousCount => previousCount + 1);
  }

  return {
    item,
    saveItem,
    loading,
    error,
    retry,
  };
}

export { useLocalStorage };

