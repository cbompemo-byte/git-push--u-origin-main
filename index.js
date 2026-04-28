const express = require('express')
const cors = require('cors')
const RunwayML = require('@runwayml/sdk').default

const app = express()
app.use(cors())
app.use(express.json())

app.post('/generate', async (req, res) => {
  try {
    const { scenes, apiKey } = req.body
    const runway = new RunwayML({ apiKey: apiKey || process.env.RUNWAY_API_SECRET })
    
    const results = await Promise.all(scenes.map(async (scene) => {
      const task = await runway.imageToVideo.create({
        model: 'gen4_turbo',
        promptText: scene.prompt,
        ratio: '720:1280',
        duration: 5
      }).waitForTaskOutput()
      return { videoUrl: task.output[0], type: scene.type }
    }))
    
    res.json({ scenes: results })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.listen(process.env.PORT || 3001, () => console.log('Worker running'))
