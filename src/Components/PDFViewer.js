import React from 'react';
import { usePdf } from 'react-pdf-js'; // Import usePdf from react-pdf-js

function PDFViewer({ url }) {
  const [loading, error, pdf] = usePdf({ file: url }); // Use usePdf hook

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading PDF: {error.message}</div>;

  return (
    <div>
      {pdf && (
        <div>
          {Array.from(new Array(pdf.numPages), (el, index) => (
            <pdf.Page key={`page_${index + 1}`} pageNumber={index + 1} /> // Accessing Page from pdf object
          ))}
        </div>
      )}
    </div>
  );
}

export default PDFViewer;
