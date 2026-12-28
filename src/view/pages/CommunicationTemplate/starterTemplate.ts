export const MJML_STARTER = `<mjml>
  <mj-body background-color="#f4f4f5">
    <mj-section background-color="#ffffff">
      <mj-column>
        <mj-text font-size="22px" font-weight="bold">Hello {{ name }}</mj-text>
        <mj-text font-size="14px">Your order {{ order_id }} is on its way.</mj-text>
        <mj-button background-color="#2563eb" href="https://example.com">
          Track order
        </mj-button>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>
`;
