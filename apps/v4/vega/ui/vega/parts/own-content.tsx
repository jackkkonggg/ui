import { Children, isValidElement, type ComponentType, type ReactNode } from "react";

function contains(children: ReactNode, type: unknown): boolean {
  return Children.toArray(children).some(
    (child) =>
      isValidElement<{ children?: ReactNode }>(child) && (child.type === type || contains(child.props.children, type)),
  );
}

function Unrendered(_: { children: ReactNode }) {
  return null;
}

/**
 * ui-sdk's roots look for their own content among the children by component identity, and
 * render a default one beside a Vega wrapper they don't recognise. When the children hold the
 * wrapper, this returns an unrendered copy of ui-sdk's content for that search to find.
 */
export function ownContent(children: ReactNode, wrapper: unknown, Content: ComponentType): ReactNode {
  return (
    contains(children, wrapper) && (
      <Unrendered>
        <Content />
      </Unrendered>
    )
  );
}
