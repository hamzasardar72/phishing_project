export const exportToCSV = (data, filename = 'export.csv') => {
    if (!data || !data.length) return;
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const exportToPNG = (elementId, filename = 'dashboard.png') => {
    // Visualizing dynamic charts to PNG usually requires html2canvas or similar.
    // For a basic implementation, we can alert that this requires the library.
    console.log('PNG Export requested for', elementId);
    // In a real app: html2canvas(document.getElementById(elementId)).then(canvas => ...)
};
