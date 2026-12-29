// A library that is made for React. It gives its props to its child, as Radix UI does.
import { cloneElement, isValidElement } from "react";

export const isElement = isValidElement;
export const Slot = ({ children, ...props }) => isValidElement(children) ? cloneElement(children, props) : "not an element";
