// vite.config.ts
import { defineConfig as defineViteConfig, mergeConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_salina_home_ui/node_modules/vite/dist/node/index.js";
import { defineConfig as defineVitestConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_salina_home_ui/node_modules/vitest/dist/config.js";
import react from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_salina_home_ui/node_modules/@vitejs/plugin-react-swc/index.mjs";
import path from "path";
import macrosPlugin from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_salina_home_ui/node_modules/vite-plugin-babel-macros/dist/plugin.js";
import tsconfigPaths from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_salina_home_ui/node_modules/vite-tsconfig-paths/dist/index.mjs";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
var __vite_injected_original_dirname = "C:\\Users\\Florvin\\Documents\\work\\main\\MFE\\mfe_salina_home_ui";
function crossOriginIsolationMiddleware(_, response, next) {
  response.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  response.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  next();
}
var crossOriginIsolation = () => {
  return {
    name: "cross-origin-isolation",
    configureServer: (server) => {
      server.middlewares.use(crossOriginIsolationMiddleware);
    },
    configurePreviewServer: (server) => {
      server.middlewares.use(crossOriginIsolationMiddleware);
    }
  };
};
function reactVirtualized() {
  const WRONG_CODE = `import { bpfrpt_proptype_WindowScroller } from "../WindowScroller.js";`;
  return {
    name: "my:react-virtualized",
    async configResolved() {
      const reactVirtualizedPath = path.dirname(
        fileURLToPath(import.meta.resolve("react-virtualized"))
      );
      const brokenFilePath = path.join(
        reactVirtualizedPath,
        "..",
        // back to dist
        "es",
        "WindowScroller",
        "utils",
        "onScroll.js"
      );
      const brokenCode = await readFile(brokenFilePath, "utf-8");
      const fixedCode = brokenCode.replace(WRONG_CODE, "");
      await writeFile(brokenFilePath, fixedCode);
    }
  };
}
var vitestConfig = defineVitestConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/__tests__/setup.ts",
    coverage: {
      provider: "istanbul",
      reporter: ["text"]
    }
  }
});
var viteConfig = defineViteConfig({
  base: "/home",
  plugins: [
    react({ plugins: [["@swc/plugin-styled-components", {}]] }),
    tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized(),
    crossOriginIsolation()
  ],
  resolve: {
    alias: {
      "@": path.resolve(__vite_injected_original_dirname, "./src")
    }
  },
  optimizeDeps: {
    exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/util"]
  },
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp"
    }
  }
});
var vite_config_default = mergeConfig(viteConfig, vitestConfig);
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGbG9ydmluXFxcXERvY3VtZW50c1xcXFx3b3JrXFxcXG1haW5cXFxcTUZFXFxcXG1mZV9zYWxpbmFfaG9tZV91aVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcRmxvcnZpblxcXFxEb2N1bWVudHNcXFxcd29ya1xcXFxtYWluXFxcXE1GRVxcXFxtZmVfc2FsaW5hX2hvbWVfdWlcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL0Zsb3J2aW4vRG9jdW1lbnRzL3dvcmsvbWFpbi9NRkUvbWZlX3NhbGluYV9ob21lX3VpL3ZpdGUuY29uZmlnLnRzXCI7Ly8vIDxyZWZlcmVuY2UgdHlwZXM9XCJ2aXRlc3RcIiAvPlxyXG5cclxuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIGFzIGRlZmluZVZpdGVDb25maWcsIG1lcmdlQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyBhcyBkZWZpbmVWaXRlc3RDb25maWcgfSBmcm9tICd2aXRlc3QvY29uZmlnJztcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0LXN3Yyc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgbWFjcm9zUGx1Z2luIGZyb20gJ3ZpdGUtcGx1Z2luLWJhYmVsLW1hY3Jvcyc7XHJcbmltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gJ3ZpdGUtdHNjb25maWctcGF0aHMnO1xyXG5pbXBvcnQgeyByZWFkRmlsZSwgd3JpdGVGaWxlIH0gZnJvbSAnZnMvcHJvbWlzZXMnO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAndXJsJztcclxuaW1wb3J0IHR5cGUgeyBQbHVnaW5PcHRpb24gfSBmcm9tICd2aXRlJztcclxuXHJcbmZ1bmN0aW9uIGNyb3NzT3JpZ2luSXNvbGF0aW9uTWlkZGxld2FyZShfOiBhbnksIHJlc3BvbnNlOiBhbnksIG5leHQ6IGFueSkge1xyXG4gIHJlc3BvbnNlLnNldEhlYWRlcignQ3Jvc3MtT3JpZ2luLU9wZW5lci1Qb2xpY3knLCAnc2FtZS1vcmlnaW4nKTtcclxuICByZXNwb25zZS5zZXRIZWFkZXIoJ0Nyb3NzLU9yaWdpbi1FbWJlZGRlci1Qb2xpY3knLCAncmVxdWlyZS1jb3JwJyk7XHJcbiAgbmV4dCgpO1xyXG59XHJcblxyXG5jb25zdCBjcm9zc09yaWdpbklzb2xhdGlvbiA9ICgpID0+IHtcclxuICByZXR1cm4ge1xyXG4gICAgbmFtZTogJ2Nyb3NzLW9yaWdpbi1pc29sYXRpb24nLFxyXG4gICAgY29uZmlndXJlU2VydmVyOiAoc2VydmVyOiBhbnkpID0+IHtcclxuICAgICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZShjcm9zc09yaWdpbklzb2xhdGlvbk1pZGRsZXdhcmUpO1xyXG4gICAgfSxcclxuICAgIGNvbmZpZ3VyZVByZXZpZXdTZXJ2ZXI6IChzZXJ2ZXI6IGFueSkgPT4ge1xyXG4gICAgICBzZXJ2ZXIubWlkZGxld2FyZXMudXNlKGNyb3NzT3JpZ2luSXNvbGF0aW9uTWlkZGxld2FyZSk7XHJcbiAgICB9LFxyXG4gIH07XHJcbn07XHJcblxyXG5mdW5jdGlvbiByZWFjdFZpcnR1YWxpemVkKCk6IFBsdWdpbk9wdGlvbiB7XHJcbiAgY29uc3QgV1JPTkdfQ09ERSA9IGBpbXBvcnQgeyBicGZycHRfcHJvcHR5cGVfV2luZG93U2Nyb2xsZXIgfSBmcm9tIFwiLi4vV2luZG93U2Nyb2xsZXIuanNcIjtgO1xyXG5cclxuICByZXR1cm4ge1xyXG4gICAgbmFtZTogJ215OnJlYWN0LXZpcnR1YWxpemVkJyxcclxuICAgIGFzeW5jIGNvbmZpZ1Jlc29sdmVkKCkge1xyXG4gICAgICBjb25zdCByZWFjdFZpcnR1YWxpemVkUGF0aCA9IHBhdGguZGlybmFtZShcclxuICAgICAgICBmaWxlVVJMVG9QYXRoKGltcG9ydC5tZXRhLnJlc29sdmUoJ3JlYWN0LXZpcnR1YWxpemVkJykpLFxyXG4gICAgICApO1xyXG5cclxuICAgICAgY29uc3QgYnJva2VuRmlsZVBhdGggPSBwYXRoLmpvaW4oXHJcbiAgICAgICAgcmVhY3RWaXJ0dWFsaXplZFBhdGgsXHJcbiAgICAgICAgJy4uJywgLy8gYmFjayB0byBkaXN0XHJcbiAgICAgICAgJ2VzJyxcclxuICAgICAgICAnV2luZG93U2Nyb2xsZXInLFxyXG4gICAgICAgICd1dGlscycsXHJcbiAgICAgICAgJ29uU2Nyb2xsLmpzJyxcclxuICAgICAgKTtcclxuICAgICAgY29uc3QgYnJva2VuQ29kZSA9IGF3YWl0IHJlYWRGaWxlKGJyb2tlbkZpbGVQYXRoLCAndXRmLTgnKTtcclxuXHJcbiAgICAgIGNvbnN0IGZpeGVkQ29kZSA9IGJyb2tlbkNvZGUucmVwbGFjZShXUk9OR19DT0RFLCAnJyk7XHJcbiAgICAgIGF3YWl0IHdyaXRlRmlsZShicm9rZW5GaWxlUGF0aCwgZml4ZWRDb2RlKTtcclxuICAgIH0sXHJcbiAgfTtcclxufVxyXG5cclxuY29uc3Qgdml0ZXN0Q29uZmlnID0gZGVmaW5lVml0ZXN0Q29uZmlnKHtcclxuICB0ZXN0OiB7XHJcbiAgICBnbG9iYWxzOiB0cnVlLFxyXG4gICAgZW52aXJvbm1lbnQ6ICdqc2RvbScsXHJcbiAgICBzZXR1cEZpbGVzOiAnLi9zcmMvX190ZXN0c19fL3NldHVwLnRzJyxcclxuICAgIGNvdmVyYWdlOiB7XHJcbiAgICAgIHByb3ZpZGVyOiAnaXN0YW5idWwnLFxyXG4gICAgICByZXBvcnRlcjogWyd0ZXh0J10sXHJcbiAgICB9LFxyXG4gIH0sXHJcbn0pO1xyXG5cclxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cclxuY29uc3Qgdml0ZUNvbmZpZyA9IGRlZmluZVZpdGVDb25maWcoe1xyXG4gIGJhc2U6ICcvaG9tZScsXHJcbiAgcGx1Z2luczogW1xyXG4gICAgcmVhY3QoeyBwbHVnaW5zOiBbWydAc3djL3BsdWdpbi1zdHlsZWQtY29tcG9uZW50cycsIHt9XV0gfSksXHJcbiAgICB0c2NvbmZpZ1BhdGhzKCksXHJcbiAgICBtYWNyb3NQbHVnaW4oKSxcclxuICAgIHJlYWN0VmlydHVhbGl6ZWQoKSxcclxuICAgIGNyb3NzT3JpZ2luSXNvbGF0aW9uKCksXHJcbiAgXSxcclxuICByZXNvbHZlOiB7XHJcbiAgICBhbGlhczoge1xyXG4gICAgICAnQCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuL3NyYycpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIG9wdGltaXplRGVwczoge1xyXG4gICAgZXhjbHVkZTogWydAZmZtcGVnL2ZmbXBlZycsICdAZmZtcGVnL3V0aWwnXSxcclxuICB9LFxyXG4gIHNlcnZlcjoge1xyXG4gICAgaGVhZGVyczoge1xyXG4gICAgICAnQ3Jvc3MtT3JpZ2luLU9wZW5lci1Qb2xpY3knOiAnc2FtZS1vcmlnaW4nLFxyXG4gICAgICAnQ3Jvc3MtT3JpZ2luLUVtYmVkZGVyLVBvbGljeSc6ICdyZXF1aXJlLWNvcnAnLFxyXG4gICAgfSxcclxuICB9LFxyXG59KTtcclxuXHJcbmV4cG9ydCBkZWZhdWx0IG1lcmdlQ29uZmlnKHZpdGVDb25maWcsIHZpdGVzdENvbmZpZyk7XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFFQSxTQUFTLGdCQUFnQixrQkFBa0IsbUJBQW1CO0FBQzlELFNBQVMsZ0JBQWdCLDBCQUEwQjtBQUNuRCxPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBQ2pCLE9BQU8sa0JBQWtCO0FBQ3pCLE9BQU8sbUJBQW1CO0FBQzFCLFNBQVMsVUFBVSxpQkFBaUI7QUFDcEMsU0FBUyxxQkFBcUI7QUFUOUIsSUFBTSxtQ0FBbUM7QUFZekMsU0FBUywrQkFBK0IsR0FBUSxVQUFlLE1BQVc7QUFDeEUsV0FBUyxVQUFVLDhCQUE4QixhQUFhO0FBQzlELFdBQVMsVUFBVSxnQ0FBZ0MsY0FBYztBQUNqRSxPQUFLO0FBQ1A7QUFFQSxJQUFNLHVCQUF1QixNQUFNO0FBQ2pDLFNBQU87QUFBQSxJQUNMLE1BQU07QUFBQSxJQUNOLGlCQUFpQixDQUFDLFdBQWdCO0FBQ2hDLGFBQU8sWUFBWSxJQUFJLDhCQUE4QjtBQUFBLElBQ3ZEO0FBQUEsSUFDQSx3QkFBd0IsQ0FBQyxXQUFnQjtBQUN2QyxhQUFPLFlBQVksSUFBSSw4QkFBOEI7QUFBQSxJQUN2RDtBQUFBLEVBQ0Y7QUFDRjtBQUVBLFNBQVMsbUJBQWlDO0FBQ3hDLFFBQU0sYUFBYTtBQUVuQixTQUFPO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixNQUFNLGlCQUFpQjtBQUNyQixZQUFNLHVCQUF1QixLQUFLO0FBQUEsUUFDaEMsY0FBYyxZQUFZLFFBQVEsbUJBQW1CLENBQUM7QUFBQSxNQUN4RDtBQUVBLFlBQU0saUJBQWlCLEtBQUs7QUFBQSxRQUMxQjtBQUFBLFFBQ0E7QUFBQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLE1BQU0sU0FBUyxnQkFBZ0IsT0FBTztBQUV6RCxZQUFNLFlBQVksV0FBVyxRQUFRLFlBQVksRUFBRTtBQUNuRCxZQUFNLFVBQVUsZ0JBQWdCLFNBQVM7QUFBQSxJQUMzQztBQUFBLEVBQ0Y7QUFDRjtBQUVBLElBQU0sZUFBZSxtQkFBbUI7QUFBQSxFQUN0QyxNQUFNO0FBQUEsSUFDSixTQUFTO0FBQUEsSUFDVCxhQUFhO0FBQUEsSUFDYixZQUFZO0FBQUEsSUFDWixVQUFVO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixVQUFVLENBQUMsTUFBTTtBQUFBLElBQ25CO0FBQUEsRUFDRjtBQUNGLENBQUM7QUFHRCxJQUFNLGFBQWEsaUJBQWlCO0FBQUEsRUFDbEMsTUFBTTtBQUFBLEVBQ04sU0FBUztBQUFBLElBQ1AsTUFBTSxFQUFFLFNBQVMsQ0FBQyxDQUFDLGlDQUFpQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFBQSxJQUMxRCxjQUFjO0FBQUEsSUFDZCxhQUFhO0FBQUEsSUFDYixpQkFBaUI7QUFBQSxJQUNqQixxQkFBcUI7QUFBQSxFQUN2QjtBQUFBLEVBQ0EsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0wsS0FBSyxLQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLElBQ3RDO0FBQUEsRUFDRjtBQUFBLEVBQ0EsY0FBYztBQUFBLElBQ1osU0FBUyxDQUFDLGtCQUFrQixjQUFjO0FBQUEsRUFDNUM7QUFBQSxFQUNBLFFBQVE7QUFBQSxJQUNOLFNBQVM7QUFBQSxNQUNQLDhCQUE4QjtBQUFBLE1BQzlCLGdDQUFnQztBQUFBLElBQ2xDO0FBQUEsRUFDRjtBQUNGLENBQUM7QUFFRCxJQUFPLHNCQUFRLFlBQVksWUFBWSxZQUFZOyIsCiAgIm5hbWVzIjogW10KfQo=
