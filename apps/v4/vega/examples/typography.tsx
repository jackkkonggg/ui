import { Typeset } from "../ui/typography";

export default function TypographyDemo() {
  return (
    <Typeset data-part-demo="wide">
      <h2>Downloads</h2>
      <p>
        Downloads play without a connection for 30 days. Find them under <code>Library</code>, or turn on{" "}
        <strong>Smart downloads</strong> to fetch the next episode when you finish one.
      </p>
      <ul>
        <li>Up to 25 titles on each device</li>
        <li>HD uses about 1.4 GB an hour</li>
      </ul>
      <blockquote>Downloads you haven&apos;t opened in 30 days are removed to free space.</blockquote>
      <h3>Quality</h3>
      <table>
        <thead>
          <tr>
            <th>Setting</th>
            <th>Per hour</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Standard</td>
            <td>600 MB</td>
          </tr>
          <tr>
            <td>HD</td>
            <td>1.4 GB</td>
          </tr>
        </tbody>
      </table>
    </Typeset>
  );
}
