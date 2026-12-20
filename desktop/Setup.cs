using System;
using System.IO;
using System.Windows.Forms;
using System.Reflection;
using System.Drawing;
class Setup {
 static string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"MirandaARQ-Studio22");
 static string menu=Environment.GetFolderPath(Environment.SpecialFolder.Programs);
 static string exe {get{return Path.Combine(dir,"MirandaARQ.exe");}}
 static string link {get{return Path.Combine(menu,"MirandaARQ Studio 2.2.lnk");}}
 static System.Threading.Mutex Reserve(){
  bool created;
  var guard=new System.Threading.Mutex(false,@"Local\MirandaARQStudioDesktop22",out created);
  if(!created){guard.Dispose();throw new IOException("Feche o MirandaARQ antes de instalar, atualizar ou remover.");}
  return guard;
 }
 static void Install(){
  using(var guard=Reserve()){
  Directory.CreateDirectory(dir);
  string tmp=Path.Combine(dir,Guid.NewGuid()+".tmp");
  try{
   using(Stream s=Assembly.GetExecutingAssembly().GetManifestResourceStream("studio")){
    if(s==null||s.Length==0)throw new IOException("Pacote incompleto.");
    using(var output=File.Open(tmp,FileMode.CreateNew,FileAccess.Write)){s.CopyTo(output);output.Flush(true);}
   }
   if(File.Exists(exe))File.Replace(tmp,exe,null);else File.Move(tmp,exe);
   dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
   dynamic l=shell.CreateShortcut(link);l.TargetPath=exe;l.WorkingDirectory=dir;l.IconLocation=exe+",0";l.Save();
  }finally{if(File.Exists(tmp))File.Delete(tmp);}
  }
 }
 static void Remove(){using(var guard=Reserve()){File.Delete(exe);File.Delete(link);}}
 [STAThread] static int Main(string[] args){
  if(args.Length==1&&args[0]=="--teste"){
   dir=menu=Path.Combine(Path.GetTempPath(),Guid.NewGuid().ToString());
   Install();
   string cofre=Path.Combine(dir,"Cofres");Directory.CreateDirectory(cofre);
   string fixture=Path.Combine(cofre,"teste.sqlite3");File.WriteAllText(fixture,"dados sintéticos");
   var bytes=File.ReadAllBytes(exe);
   using(var guard=Reserve()){
    bool refused=false;try{Install();}catch(IOException){refused=true;}
    if(!refused)return 4;
   }
   Install();
   if(!System.Linq.Enumerable.SequenceEqual(bytes,File.ReadAllBytes(exe)))return 5;
   if(!File.Exists(link)||!File.Exists(exe))return 2;
   Remove();if(File.Exists(link)||File.Exists(exe)||File.ReadAllText(fixture)!="dados sintéticos")return 3;
   File.Delete(fixture);Directory.Delete(cofre);Directory.Delete(dir);return 0;
  }
  Application.EnableVisualStyles();
  var f=new Form{Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath),Text="MirandaARQ  •  Instalação",ClientSize=new Size(560,310),StartPosition=FormStartPosition.CenterScreen,MaximizeBox=false,FormBorderStyle=FormBorderStyle.FixedDialog,BackColor=Color.FromArgb(23,27,36),ForeColor=Color.White,Font=new Font("Segoe UI",10)};
  f.Controls.Add(new Label{Text="MirandaARQ   /   Studio 2.2.0-rc.3",Font=new Font("Segoe UI",19,FontStyle.Bold),Bounds=new Rectangle(26,22,510,48)});
  f.Controls.Add(new Label{Text="Editor local de sites para Windows   •   Chrome ou Edge\n\nO instalador cria um atalho no menu Iniciar. Para remover o programa, abra este instalador novamente. Projetos e perfil local serão preservados.\n\n"+dir,Bounds=new Rectangle(29,83,510,148)});
  var install=new Button{Text="Instalar ou atualizar",BackColor=Color.FromArgb(158,243,214),ForeColor=Color.Black,FlatStyle=FlatStyle.Flat,Bounds=new Rectangle(29,245,225,40)};
  var remove=new Button{Text="Remover aplicativo",FlatStyle=FlatStyle.Flat,Bounds=new Rectangle(267,245,225,40),Enabled=File.Exists(exe)};
  install.Click+=(o,e)=>{try{Install();MessageBox.Show("Abra MirandaARQ Studio 2.2 pelo menu Iniciar.");f.Close();}catch(Exception ex){MessageBox.Show("Feche o editor e tente novamente. "+ex.Message);}};
  remove.Click+=(o,e)=>{if(MessageBox.Show("Remover o executável e o atalho?","MirandaARQ",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;try{Remove();MessageBox.Show("Aplicativo removido. Dados preservados.");f.Close();}catch(Exception ex){MessageBox.Show(ex.Message);}};
  f.Controls.Add(install);f.Controls.Add(remove);Application.Run(f);return 0;
 }
}
