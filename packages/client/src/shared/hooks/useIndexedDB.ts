import { useState, useEffect, useCallback } from 'react'

const DB_NAME = 'alkaarify'
const DB_VERSION = 1
const STORE_NAME = 'kv'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
  })
}

export function useIndexedDB<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const loadValue = async () => {
      try {
        const db = await openDB()
        const transaction = db.transaction(STORE_NAME, 'readonly')
        const store = transaction.objectStore(STORE_NAME)
        const request = store.get(key)

        request.onsuccess = () => {
          const result = request.result
          if (result !== undefined) {
            setStoredValue(result)
          }
          setReady(true)
        }
        request.onerror = () => setReady(true)
      } catch {
        setReady(true)
      }
    }

    loadValue()
  }, [key])

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value
    setStoredValue(valueToStore)

    const saveValue = async () => {
      try {
        const db = await openDB()
        const transaction = db.transaction(STORE_NAME, 'readwrite')
        const store = transaction.objectStore(STORE_NAME)
        store.put(valueToStore, key)
      } catch (error) {
        console.warn(`Error saving to IndexedDB key "${key}":`, error)
      }
    }

    saveValue()
  }, [key, storedValue])

  return [storedValue, setValue]
}