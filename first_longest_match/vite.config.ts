//markiere nun für rückverfolgbarkeit zeilen die für den "fsm"-fix zuständig sind mit //*
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"; //*

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {//*
        alias: {//*
            fsm: path.resolve(__dirname, "node_modules/fsm/index.js"), //*
        }, //*
    } //*
})
