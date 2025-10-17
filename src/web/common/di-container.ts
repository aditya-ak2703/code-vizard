import { Container } from "inversify";

const container: Container = new Container({
    autobind: true,
    defaultScope: "Request",
});

export default container;
