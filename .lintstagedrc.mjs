export default {
    '*.{js,jsx,ts,tsx}': (filenames) => {
        // Filter out deleted files and files from 'src/new modal ui' directory
        const filteredFilenames = filenames.filter(
            (file) => !file.includes('src/new modal ui') && !file.includes('src\\new modal ui')
        );

        if (filteredFilenames.length === 0) {
            return [];
        }

        // Return commands WITH properly quoted filenames
        const quotedFiles = filteredFilenames.map(f => `"${f}"`).join(' ');
        return [
            `eslint --fix ${quotedFiles}`,
            `prettier --write ${quotedFiles}`,
        ];
    },
    '*.{json,css,md}': (filenames) => {
        // Filter out deleted files and files from 'src/new modal ui' directory  
        const filteredFilenames = filenames.filter(
            (file) => !file.includes('src/new modal ui') && !file.includes('src\\new modal ui')
        );

        if (filteredFilenames.length === 0) {
            return [];
        }

        const quotedFiles = filteredFilenames.map(f => `"${f}"`).join(' ');
        return [`prettier --write ${quotedFiles}`];
    },
};
