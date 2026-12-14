# Publish a PDF

1. [Upload your PDF](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/upload/main/papers) and select **Commit changes**. The file and its revision history are public.
2. Once GitHub Pages finishes building, the paper appears on [the site](https://jeremiahsturdivant.github.io/). A file named `City_Council-Votes.pdf` appears as **City Council Votes**. Keep the filename when updating the paper to preserve its link.

To add a title, date, summary or discussion, create a [Markdown article](../_papers) and include these fields between the `---` markers at the top. Use the exact filename, including any spaces and capitalization.

```yaml
kind: Paper
origin: Coursework
pdf: "/papers/City_Council-Votes.pdf"
```

The article and its PDF appear together in a single listing.

Choose `Coursework` for assignments and `Independent` for self-directed work. Preserve submitted text and figures exactly when styling a PDF. See the [publishing guide](../README.md) for the archive filters and interactive figures.
