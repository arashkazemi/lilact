import SwaggerUI from "swagger-ui-react";
const spec = {
	openapi: "3.0.0",
	info: { title: "Pets", version: "1" },
	paths: { "/pets": { get: { summary: "all pets", tags: ["pets"], responses: { 200: { description: "ok" } } } } },
};
export const App = () => <SwaggerUI spec={spec} />;
export const steps = [{ click: ".opblock-summary-control" }, { click: ".try-out__btn" }];
export const wait = 2000;
