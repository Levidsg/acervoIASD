"use client";
import { createBrowserClient } from "@supabase/ssr";
import { supabaseUrl, supabaseAnonKey } from "../config";

let cliente: ReturnType<typeof createBrowserClient> | null = null;

export function clienteNavegador() {
  if (!cliente) cliente = createBrowserClient(supabaseUrl, supabaseAnonKey);
  return cliente;
}
