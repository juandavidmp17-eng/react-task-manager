
import { useState, useEffect } from 'react';

function isValidTodoList(value) {
  return (
    Array.isArray(value) &&
    value.every((todo) =>
      todo !== null &&
      typeof todo === 'object' &&
      typeof todo.id === 'string' &&
      typeof todo.text === 'string' &&
      typeof todo.completed === 'boolean'
    )
  );
}

function useLocalStorage(itemName, initialValue) {
  const [item, setItem] = useState(initialValue);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const retrieveData = async () => {
      setLoading(true);
      setLoadError(null);

      try {
        // Simulamos una operación asíncrona.
        await new Promise(resolve => setTimeout(resolve, 2000));

        const savedItem = window.localStorage.getItem(itemName);

        if (savedItem !== null) {
          const parsedItem = JSON.parse(savedItem);

          // Valida la estructura completa antes de aceptar los datos recuperados.
          if (Array.isArray(initialValue) && !isValidTodoList(parsedItem)) {
            throw new Error('Los datos almacenados no tienen una estructura válida.');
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
          setLoadError(error.message);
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
      !isValidTodoList(newItem)
    ) {
      throw new Error(
        'No se puede guardar una lista de tareas inválida.'
      );
    }

    window.localStorage.setItem(
      itemName,
      JSON.stringify(newItem)
    );

    setItem(newItem);
    setSaveError(null);
    return true;

  } catch (error) {
    console.error('Error guardando datos:', error);
    setSaveError(error.message);
    return false;
  }
}

  function retry() {
    setRetryCount(previousCount => previousCount + 1);
  }

  return {
    item,
    saveItem,
    loading,
    loadError,
    saveError,
    retry,
  };
}

export { useLocalStorage };

