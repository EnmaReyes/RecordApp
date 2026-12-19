import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { calcSpread } from "../utils/calcs.js";
import { clearAuthStorage } from "../utils/authStorage.js";
import { FIAT_ORDER } from "../constants/fiats.js";
import { CurrencyContext } from "./useCurrencies.js";
import { http } from "../services/http.js";
import { normalizeCurrency } from "../utils/normalizeCurrency.js";

export const CurrencyProvider = ({ children }) => {
  // ============================================================
  // 💰 PRECIOS ACTUALES
  // ============================================================

  const [currencies, setCurrencies] = useState([]);
  // Arranca en true para cubrir la carga inicial desde la DB
  const [loading, setLoading] = useState(true);

  // ============================================================
  // 🕘 HISTORIAL
  // ============================================================

  // Lista liviana de snapshots para el selector
  const [snapshots, setSnapshots] = useState([]);

  // Precios del snapshot seleccionado
  const [historyPrices, setHistoryPrices] = useState([]);

  // Loading independiente del historial
  const [historyLoading, setHistoryLoading] = useState(false);

  /*
   * Señal de actualización:
   *
   * Se incrementa cuando el usuario actualiza tasas (todas o un fiat)
   * para que la UI de historial se sincronice sin recargar la página.
   * Incluye el snapshot creado por la actualización completa para
   * poder seleccionarlo aunque el listado por fecha aún no lo incluya.
   */
  const [refreshInfo, setRefreshInfo] = useState({
    version: 0,
    snapshotId: null,
    createdAt: null,
    isFullUpdate: false,
  });

  const apiUrl = import.meta.env.VITE_API_URL;
  const urlDB = import.meta.env.VITE_URLDB;
  const BaseUrl = import.meta.env.VITE_BASE_URL;

  // ============================================================
  // 🔐 ESTADO DE AUTENTICACIÓN
  // ============================================================

  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem("jwt");
    const id = localStorage.getItem("id");
    const role = localStorage.getItem("role");
    const firstName = localStorage.getItem("firstName");
    const lastName = localStorage.getItem("lastName");
    const photo = localStorage.getItem("photo");
    const companyName = localStorage.getItem("companyName");
    const email = localStorage.getItem("email");

    return token
      ? {
          token,
          id,
          role,
          firstName,
          lastName,
          photo,
          companyName,
          email,
        }
      : null;
  });

  // ============================================================
  // 🔄 ACTUALIZA DB DESDE API EXTERNA
  // ============================================================

  const updateFromApi = useCallback(async () => {
    try {
      const response = await http.get(apiUrl, {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      return response.data ?? {};
    } catch (error) {
      console.error("❌ Error updating currencies from API:", error);

      return null;
    }
  }, [apiUrl]);

  // ============================================================
  // 🔄 ACTUALIZA UN FIAT
  // ============================================================

  const updateOneFiatApi = useCallback(
    async (fiat) => {
      try {
        await http.get(`${apiUrl}/${fiat}`, {
          headers: {
            "Cache-Control": "no-cache",
          },
        });

        const response = await http.get(`${urlDB}/${fiat}`);

        const raw = response.data.data || response.data;

        const normalized = normalizeCurrency(raw);

        const updated = {
          ...normalized,
          spread: calcSpread(normalized.sellPrice, normalized.buyPrice),
        };

        setCurrencies((prev) =>
          prev
            .map((c) => (c.fiat === fiat ? updated : c))
            .sort(
              (a, b) => FIAT_ORDER.indexOf(a.fiat) - FIAT_ORDER.indexOf(b.fiat),
            ),
        );

        /*
         * La actualización de un solo fiat crea un snapshot parcial
         * (solo esa moneda). No debe seleccionarse como historial
         * completo, pero sí avisa que la lista debe refrescarse.
         */
        setRefreshInfo((prev) => ({
          version: prev.version + 1,
          snapshotId: null,
          createdAt: null,
          isFullUpdate: false,
        }));
      } catch (error) {
        console.error(`❌ Error updating ${fiat}:`, error);
      }
    },
    [apiUrl, urlDB],
  );

  // ============================================================
  // 💾 OBTIENE PRECIOS ACTUALES DESDE DB
  // ============================================================

  const fetchFromDB = useCallback(async () => {
    try {
      const response = await http.get(urlDB, {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      const rawData = response.data.data || response.data;

      const formatted = rawData
        .map((item) => {
          const normalized = normalizeCurrency(item);

          return {
            ...normalized,
            spread: calcSpread(normalized.sellPrice, normalized.buyPrice),
          };
        })
        .sort((a, b) => FIAT_ORDER.indexOf(a.fiat) - FIAT_ORDER.indexOf(b.fiat));

      setCurrencies(formatted);
    } catch (error) {
      console.error("❌ Error fetching currencies from DB:", error);
    }
  }, [urlDB]);

  // ============================================================
  // 🕘 OBTENER LISTA DE SNAPSHOTS
  // ============================================================

  const fetchSnapshots = useCallback(async () => {
    try {
      const response = await http.get(`${BaseUrl}/history`, {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      const rawData = response.data.data || response.data;

      if (!Array.isArray(rawData)) {
        setSnapshots([]);
        return [];
      }

      /*
       * IMPORTANTE:
       *
       * Aquí NO guardamos "prices".
       *
       * Solo conservamos la información necesaria
       * para mostrar el selector de fecha/hora.
       */

      const formattedSnapshots = rawData.map((snapshot) => ({
        id: snapshot.id,
        snapshotId: snapshot.snapshotId,
        createdAt: snapshot.createdAt,
      }));

      setSnapshots(formattedSnapshots);

      return formattedSnapshots;
    } catch (error) {
      console.error("❌ Error fetching history snapshots:", error);

      setSnapshots([]);

      return [];
    }
  }, [BaseUrl]);

  // ============================================================
  // 🕘 OBTENER PRECIOS DE UN SNAPSHOT
  // ============================================================

  const fetchHistorySnapshot = useCallback(
    async (snapshotId) => {
      if (!snapshotId) {
        setHistoryPrices([]);
        return [];
      }

      setHistoryLoading(true);

      try {
        const response = await http.get(
          `${BaseUrl}/history/snapshot/${snapshotId}`,
          {
            headers: {
              "Cache-Control": "no-cache",
            },
          },
        );

        const responseData = response.data;

        /*
         * El endpoint puede devolver:
         *
         * { data: {...} }
         *
         * o directamente:
         *
         * {...}
         *
         * o incluso:
         *
         * { data: [{...}] }
         */
        let raw = responseData?.data ?? responseData;

        if (Array.isArray(raw)) {
          raw = raw[0];
        }

        const prices = raw?.prices;

        if (!prices || typeof prices !== "object") {
          console.warn("⚠️ El snapshot no contiene prices:", snapshotId, raw);

          setHistoryPrices([]);
          return [];
        }

        const formatted = Object.values(prices)
          .map((item) => {
            const normalized = normalizeCurrency(item);

            return {
              ...normalized,
              spread: calcSpread(normalized.sellPrice, normalized.buyPrice),
            };
          })
          .sort(
            (a, b) => FIAT_ORDER.indexOf(a.fiat) - FIAT_ORDER.indexOf(b.fiat),
          );

        setHistoryPrices(formatted);

        return formatted;
      } catch (error) {
        console.error(`❌ Error fetching snapshot ${snapshotId}:`, error);

        setHistoryPrices([]);

        return [];
      } finally {
        setHistoryLoading(false);
      }
    },
    [BaseUrl],
  );

  // ============================================================
  // 📅 OBTENER HISTORIAL POR FECHA
  // ============================================================

  const fetchHistoryByDate = useCallback(
    async (date) => {
      if (!date) {
        setSnapshots([]);
        return [];
      }

      try {
        /*
         * El backend debe filtrar por el día local del usuario, no por
         * el día UTC: un snapshot creado a las 22:21 (UTC-3) ya es del
         * día siguiente en UTC y se perdía del selector.
         */
        const start = new Date(`${date}T00:00:00`);
        const end = new Date(`${date}T23:59:59.999`);

        const params = new URLSearchParams({
          start: start.toISOString(),
          end: end.toISOString(),
        });

        const response = await http.get(
          `${BaseUrl}/history/date/${date}?${params.toString()}`,
          {
            headers: {
              "Cache-Control": "no-cache",
            },
          },
        );

        const rawData = response.data.data || response.data;

        if (!Array.isArray(rawData)) {
          setSnapshots([]);
          return [];
        }

        const formattedSnapshots = rawData.map((snapshot) => ({
          id: snapshot.id,
          snapshotId: snapshot.snapshotId,
          createdAt: snapshot.createdAt,
        }));

        setSnapshots(formattedSnapshots);

        return formattedSnapshots;
      } catch (error) {
        console.error(`❌ Error fetching history for ${date}:`, error);

        setSnapshots([]);

        return [];
      }
    },
    [BaseUrl],
  );

  // ============================================================
  // 🚀 AL MONTAR
  // ============================================================

  const initialFetchDoneRef = useRef(false);

  useEffect(() => {
    if (initialFetchDoneRef.current) return;
    initialFetchDoneRef.current = true;

    fetchFromDB().finally(() => {
      setLoading(false);
    });
  }, [fetchFromDB]);

  // Si el cliente HTTP detecta un 401, limpia también el estado de React
  useEffect(() => {
    const handleUnauthorized = () => setAuth(null);

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // ============================================================
  // 🔁 REFETCH COMPLETO
  // ============================================================

  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      const updateResult = await updateFromApi();
      await fetchFromDB();

      if (updateResult) {
        setRefreshInfo((prev) => ({
          version: prev.version + 1,
          snapshotId: updateResult.snapshotId ?? null,
          createdAt: updateResult.history?.createdAt ?? null,
          isFullUpdate: true,
        }));
      }
    } finally {
      setLoading(false);
    }
  }, [updateFromApi, fetchFromDB]);

  // ============================================================
  // 🔐 LOGIN
  // ============================================================

  const login = useCallback(
    ({
      token,
      id,
      role,
      firstName,
      lastName,
      photo,
      companyName,
      email,
    }) => {
      localStorage.setItem("jwt", token);
      localStorage.setItem("id", id);
      localStorage.setItem("role", role);
      localStorage.setItem("firstName", firstName);
      localStorage.setItem("lastName", lastName);
      localStorage.setItem("photo", photo);
      localStorage.setItem("companyName", companyName || "");
      localStorage.setItem("email", email || "");

      setAuth({
        token,
        id,
        role,
        firstName,
        lastName,
        photo,
        companyName,
        email,
      });
    },
    [],
  );

  // ============================================================
  // 🔐 LOGOUT
  // ============================================================

  const logout = useCallback(() => {
    clearAuthStorage();

    setAuth(null);
  }, []);

  // ============================================================
  // ✏️ ACTUALIZAR USUARIO
  // ============================================================

  const updateUser = useCallback(
    async (id, updatedData) => {
      try {
        const response = await http.patch(
          `${BaseUrl}/api/users/${id}`,
          updatedData,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${auth?.token}`,
            },
          },
        );

        const data = response.data;

        localStorage.setItem("firstName", data.first_name);
        localStorage.setItem("lastName", data.last_name);
        localStorage.setItem("photo", data.photo);
        localStorage.setItem("companyName", data.company_name || "");
        localStorage.setItem("role", data.role);
        localStorage.setItem("email", data.email);
        localStorage.setItem("id", data.id);

        setAuth({
          token: auth.token,
          id: data.id,
          role: data.role,
          firstName: data.first_name,
          lastName: data.last_name,
          photo: data.photo,
          companyName: data.company_name || "",
          email: data.email,
        });

        return data;
      } catch (error) {
        console.error("❌ Error actualizando usuario:", error);

        throw error;
      }
    },
    [BaseUrl, auth],
  );

  // ============================================================
  // 🌎 CONTEXT
  // ============================================================

  const value = useMemo(
    () => ({
      // Precios actuales
      currencies,
      loading,
      fetchData,
      updateOneFiatApi,

      // Historial
      snapshots,
      historyPrices,
      historyLoading,
      refreshInfo,
      fetchSnapshots,
      fetchHistorySnapshot,
      fetchHistoryByDate,
      setHistoryPrices,

      // Auth
      auth,
      login,
      logout,
      updateUser,
    }),
    [
      currencies,
      loading,
      fetchData,
      updateOneFiatApi,
      snapshots,
      historyPrices,
      historyLoading,
      refreshInfo,
      fetchSnapshots,
      fetchHistorySnapshot,
      fetchHistoryByDate,
      auth,
      login,
      logout,
      updateUser,
    ],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};
