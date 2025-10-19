import { createFileRoute } from '@tanstack/react-router'
import { Upload, FileText, Trash2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

export const Route = createFileRoute('/_app/seeds')({
  component: SeedsPage,
})

// Temporary fake seed documents
const initialSeeds = [
  {
    id: 'seed-1',
    name: 'Machine Learning Fundamentals.pdf',
    uploadedAt: '2024-01-15',
    size: '2.4 MB',
  },
  {
    id: 'seed-2',
    name: 'Database Design Principles.docx',
    uploadedAt: '2024-01-10',
    size: '1.8 MB',
  },
  {
    id: 'seed-3',
    name: 'React Best Practices.pdf',
    uploadedAt: '2024-01-05',
    size: '3.2 MB',
  },
]

function SeedsPage() {
  const [seeds, setSeeds] = useState(initialSeeds)

  const handleDelete = (id: string) => {
    setSeeds(seeds.filter((seed) => seed.id !== id))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Pods</h1>
          <p className="text-muted-foreground">
            Upload documents to use as knowledge sources for generating concept maps
          </p>
        </div>
        <Button>
          <Upload className="mr-2 size-4" />
          Upload Document
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload Area</CardTitle>
          <CardDescription>
            Drag and drop files here or click to browse. Supported formats: PDF, DOCX, TXT
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="dropzone-file"
              className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80 transition-colors border-muted-foreground/25"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="size-10 mb-3 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF, DOCX, or TXT files (MAX. 10MB)
                </p>
              </div>
              <input id="dropzone-file" type="file" className="hidden" />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Uploaded Documents</CardTitle>
          <CardDescription>
            {seeds.length} {seeds.length === 1 ? 'document' : 'documents'} available for concept map generation
          </CardDescription>
        </CardHeader>
        <CardContent>
          {seeds.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="size-12 mx-auto mb-4 opacity-50" />
              <p>No documents uploaded yet</p>
              <p className="text-sm">Upload your first document to get started</p>
            </div>
          ) : (
            <div className="space-y-2">
              {seeds.map((seed) => (
                <div
                  key={seed.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <FileText className="size-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{seed.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Uploaded on {seed.uploadedAt} • {seed.size}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(seed.id)}
                    className="hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
